const fs = require('fs');
const path = require('path');
const AdmZip = require('adm-zip');
const xlsx = require('xlsx');
const cloudinary = require('cloudinary').v2;
const Exam = require('../models/Exam');

// Config Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Helper: Determine Part Type
const getPartType = (partNum) => {
    return [1, 2, 5].includes(partNum) ? 'single' : 'grouped';
};

// Helper: Upload Logic
const uploadAsset = async (filePath) => {
    try {
        const result = await cloudinary.uploader.upload(filePath, { resource_type: "auto", folder: "toeic_smart_import" });
        return result.secure_url;
    } catch (e) {
        console.error(`Upload failed for ${filePath}`, e);
        return null; // Don't crash, just skip
    }
};

exports.importExam = async (req, res) => {
    let tempDir = null;
    try {
        // 1. Validation
        if (!req.files || !req.files.excel || !req.files.zip) {
            return res.status(400).json({ success: false, message: "Missing Excel or Zip file." });
        }

        const excelPath = req.files.excel[0].path;
        const zipPath = req.files.zip[0].path;
        const examTitle = req.body.title || `Smart Import ${new Date().toLocaleDateString()}`;

        // 2. Extract Zip (Media)
        tempDir = path.join(__dirname, '..', 'temp', `smart_${Date.now()}`);
        if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

        const zip = new AdmZip(zipPath);
        zip.extractAllTo(tempDir, true);

        // 3. Upload Media & Build Map
        const mediaMap = new Map(); // filename.ext -> url
        let globalListeningAudio = null; // Store detected listening file

        // Recursive file walker
        const walkSync = async (dir, filelist = []) => {
            const files = fs.readdirSync(dir);
            for (const file of files) {
                const filepath = path.join(dir, file);
                const stat = fs.statSync(filepath);
                if (stat.isDirectory()) {
                    await walkSync(filepath, filelist);
                } else {
                    // Upload
                    const url = await uploadAsset(filepath);
                    if (url) {
                        // Check for special "listening" file (case insensitive, must include 'listening' and end with audio ext)
                        if (file.toLowerCase().includes('listening') && (file.endsWith('.mp3') || file.endsWith('.wav'))) {
                            globalListeningAudio = url;
                        }
                        mediaMap.set(file, url);
                    }
                }
            }
        };

        console.log("Starting Media Upload...");
        await walkSync(tempDir);
        console.log(`Uploaded ${mediaMap.size} files. Global Audio: ${globalListeningAudio}`);

        // 4. Parse Excel
        const workbook = xlsx.readFile(excelPath);
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = xlsx.utils.sheet_to_json(sheet); // Array of objects

        // 5. Grouping Algorithm
        // Structure: partMap = { 1: { questions: [] }, 6: { groups: { 'G101': { content, questions: [] } } } }
        const partsContainer = {};

        // Initialize 7 parts
        for (let i = 1; i <= 7; i++) {
            partsContainer[i] = {
                type: getPartType(i),
                singleQuestions: [],
                groupedMap: new Map() // ID -> { content: {}, questions: [] }
            };
        }

        // Iterate Rows
        rows.forEach((row, index) => {
            const pNum = parseInt(row.Part);
            if (!pNum || pNum < 1 || pNum > 7) return; // Skip invalid rows

            const qObj = {
                question_number: parseInt(row.Q_Number),
                text: row.Question_Text || "",
                options: [row.Option_A, row.Option_B, row.Option_C, row.Option_D].filter(Boolean),
                correct_answer: (row.Correct_Answer || "").toUpperCase().trim(),
                explanation: row.Explanation || "",
                image: null,
                audio: null
            };

            // Link Media (Question Level)
            if (row.Media_File && mediaMap.has(row.Media_File)) {
                const url = mediaMap.get(row.Media_File);
                if (url.endsWith('.mp3') || url.endsWith('.wav')) qObj.audio = url;
                else qObj.image = url;
            }

            // Logic Split
            if (getPartType(pNum) === 'single') {
                partsContainer[pNum].singleQuestions.push(qObj);
            } else {
                // Grouped
                const gID = row.Group_ID || `AUTO_G_${index}`; // Fallback ID
                if (!partsContainer[pNum].groupedMap.has(gID)) {
                    // Create New Group
                    const groupContent = { text: row.Transcript_Passage || null, image: null, audio: null };

                    // Link Media (Group Level - usually passage audio/image)
                    if (row.Media_File && mediaMap.has(row.Media_File)) {
                        const url = mediaMap.get(row.Media_File);
                        if (url.endsWith('.mp3') || url.endsWith('.wav')) groupContent.audio = url;
                        else groupContent.image = url;
                    }

                    partsContainer[pNum].groupedMap.set(gID, {
                        group_content: groupContent,
                        questions: []
                    });
                }

                partsContainer[pNum].groupedMap.get(gID).questions.push(qObj);
            }
        });

        // 6. Transform to Final Mongoose Structure
        const finalParts = [];
        const partTitles = [
            "", "Part 1: Photographs", "Part 2: Question-Response", "Part 3: Conversations",
            "Part 4: Talks", "Part 5: Incomplete Sentences", "Part 6: Text Completion", "Part 7: Reading Comprehension"
        ];

        for (let i = 1; i <= 7; i++) {
            const container = partsContainer[i];
            const partObj = {
                part_number: i,
                title: partTitles[i],
                type: container.type,
                questions: [],
                groups: []
            };

            if (container.type === 'single') {
                partObj.questions = container.singleQuestions.sort((a, b) => a.question_number - b.question_number);
            } else {
                // Flatten Groups
                for (const group of container.groupedMap.values()) {
                    group.questions.sort((a, b) => a.question_number - b.question_number);
                    partObj.groups.push(group);
                }
            }
            finalParts.push(partObj);
        }

        // 7. Save
        const newExam = new Exam({
            title: examTitle,
            parts: finalParts,
            listening_audio: globalListeningAudio, // Attach specific listening file
            is_published: true
        });

        await newExam.save();

        // Cleanup
        if (tempDir) fs.rmSync(tempDir, { recursive: true, force: true });
        if (req.files.excel) fs.unlinkSync(req.files.excel[0].path);
        if (req.files.zip) fs.unlinkSync(req.files.zip[0].path);

        res.status(200).json({ success: true, examId: newExam._id, message: "Import Successful!" });

    } catch (error) {
        console.error("Smart Import Error:", error);
        if (tempDir && fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });
        res.status(500).json({ success: false, message: error.message });
    }
};
