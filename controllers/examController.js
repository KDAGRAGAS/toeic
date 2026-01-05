const Exam = require('../models/Exam');
const ExamResult = require('../models/ExamResult');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const unzipper = require('unzipper');
const xlsx = require('xlsx');
const path = require('path');

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

/**
 * Import Exam from Excel + ZIP
 */
exports.importExam = async (req, res) => {
    let unzipPath = null;
    let excelPath = null;
    let zipPath = null;

    try {
        // 1. Validate files
        if (!req.files || !req.files['excel'] || !req.files['zip']) {
            return res.status(400).json({
                success: false,
                message: 'Both Excel and Zip files are required.'
            });
        }

        const excelFile = req.files['excel'][0];
        const zipFile = req.files['zip'][0];
        excelPath = excelFile.path;
        zipPath = zipFile.path;

        console.log('📁 Files received:', { excel: excelFile.originalname, zip: zipFile.originalname });

        // 2. Parse Excel
        const workbook = xlsx.readFile(excelPath);
        const sheetName = workbook.SheetNames[0];
        const rows = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

        if (rows.length === 0) {
            return res.status(400).json({ success: false, message: 'Excel file is empty.' });
        }

        console.log(`📊 Parsed ${rows.length} rows from Excel`);

        // 3. Extract ZIP
        unzipPath = path.join(path.dirname(zipPath), 'extracted-' + Date.now());
        await fs.promises.mkdir(unzipPath, { recursive: true });

        await new Promise((resolve, reject) => {
            fs.createReadStream(zipPath)
                .pipe(unzipper.Extract({ path: unzipPath }))
                .on('close', resolve)
                .on('error', reject);
        });

        console.log('📦 ZIP extracted to:', unzipPath);

        // 4. Group data by Part and GroupID
        const groupedData = {};
        rows.forEach(row => {
            const key = `${row.Part}_${row.GroupID}`;

            if (!groupedData[key]) {
                groupedData[key] = {
                    part: parseInt(row.Part),
                    groupId: row.GroupID,
                    resources: [],
                    questions: []
                };
            }

            // Add resource if specified (only once per group)
            if (row.ResourceFile && row.ResourceType) {
                const existingResource = groupedData[key].resources.find(
                    r => r.filename === row.ResourceFile
                );

                if (!existingResource) {
                    groupedData[key].resources.push({
                        type: row.ResourceType.toLowerCase(),
                        filename: row.ResourceFile,
                        content: row.PassageText || null
                    });
                }
            }

            // Add question
            // Filter out empty options (Part 2 has only 3 options: A, B, C)
            const options = [row.OptionA, row.OptionB, row.OptionC, row.OptionD].filter(Boolean);

            // Validate option count
            if (options.length < 3 || options.length > 4) {
                console.warn(`⚠️  Row ${row.QuestionNumber}: Invalid option count (${options.length}). Expected 3 or 4.`);
            }

            groupedData[key].questions.push({
                question_number: parseInt(row.QuestionNumber),
                text: row.QuestionText || '',
                options: options,
                correct_answer: row.CorrectAnswer,
                explanation: row.Explanation || ''
            });
        });

        console.log(`🔗 Grouped into ${Object.keys(groupedData).length} item groups`);

        // 5. Upload media files to Cloudinary
        const uploadedResources = {};

        // Helper function to upload file
        const uploadFile = async (filename) => {
            if (uploadedResources[filename]) {
                return uploadedResources[filename];
            }

            const filePath = path.join(unzipPath, filename);

            if (!fs.existsSync(filePath)) {
                console.warn(`⚠️  File not found: ${filename}`);
                return null;
            }

            try {
                const result = await cloudinary.uploader.upload(filePath, {
                    resource_type: 'auto',
                    folder: 'toeic-exams'
                });
                uploadedResources[filename] = result.secure_url;
                console.log(`✅ Uploaded: ${filename}`);
                return result.secure_url;
            } catch (error) {
                console.error(`❌ Upload failed for ${filename}:`, error.message);
                return null;
            }
        };

        // Upload all resource files
        for (const group of Object.values(groupedData)) {
            for (const resource of group.resources) {
                if (resource.filename) {
                    resource.url = await uploadFile(resource.filename);
                }
            }
        }

        // 6. Upload global listening audio (if exists)
        let globalListeningAudio = null;
        const globalAudioPath = path.join(unzipPath, 'listening_full.mp3');

        if (fs.existsSync(globalAudioPath)) {
            console.log('🎵 Uploading global listening audio...');
            try {
                const result = await cloudinary.uploader.upload(globalAudioPath, {
                    resource_type: 'video', // mp3 is treated as video
                    folder: 'toeic-exams'
                });
                globalListeningAudio = result.secure_url;
                console.log('✅ Global audio uploaded');
            } catch (error) {
                console.error('❌ Global audio upload failed:', error.message);
            }
        }

        // 7. Build Exam object
        const partTitles = {
            1: 'Part 1: Photographs',
            2: 'Part 2: Question-Response',
            3: 'Part 3: Conversations',
            4: 'Part 4: Talks',
            5: 'Part 5: Incomplete Sentences',
            6: 'Part 6: Text Completion',
            7: 'Part 7: Reading Comprehension'
        };

        // Group by part number
        const partGroups = {};
        Object.values(groupedData).forEach(group => {
            if (!partGroups[group.part]) {
                partGroups[group.part] = {
                    part_number: group.part,
                    title: partTitles[group.part] || `Part ${group.part}`,
                    directions: '',
                    global_audio: null,
                    groups: []
                };
            }

            partGroups[group.part].groups.push({
                group_id: group.groupId,
                resources: group.resources.map(r => ({
                    type: r.type,
                    url: r.url,
                    content: r.content,
                    filename: r.filename
                })),
                questions: group.questions.sort((a, b) => a.question_number - b.question_number)
            });
        });

        // Assign global audio to listening parts
        if (globalListeningAudio) {
            [1, 2, 3, 4].forEach(partNum => {
                if (partGroups[partNum]) {
                    partGroups[partNum].global_audio = globalListeningAudio;
                }
            });
        }

        const examData = {
            title: req.body.title || rows[0].ExamTitle || 'Imported Exam',
            description: req.body.description || '',
            duration: parseInt(req.body.duration) || 120,
            is_published: false,
            created_by: req.user ? req.user.id : null,
            parts: Object.values(partGroups).sort((a, b) => a.part_number - b.part_number)
        };

        // 8. Save to database
        const exam = await Exam.create(examData);

        console.log(`🎉 Exam created successfully: ${exam._id}`);

        // 9. Cleanup
        if (excelPath) fs.unlinkSync(excelPath);
        if (zipPath) fs.unlinkSync(zipPath);
        if (unzipPath) {
            fs.rmSync(unzipPath, { recursive: true, force: true });
        }

        res.status(200).json({
            success: true,
            message: 'Exam imported successfully',
            examId: exam._id,
            stats: {
                totalParts: exam.parts.length,
                totalGroups: exam.parts.reduce((sum, p) => sum + p.groups.length, 0),
                totalQuestions: exam.total_questions
            }
        });

    } catch (error) {
        console.error('❌ Import error:', error);

        // Cleanup on error
        if (excelPath && fs.existsSync(excelPath)) fs.unlinkSync(excelPath);
        if (zipPath && fs.existsSync(zipPath)) fs.unlinkSync(zipPath);
        if (unzipPath && fs.existsSync(unzipPath)) {
            fs.rmSync(unzipPath, { recursive: true, force: true });
        }

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * Get all exams
 */
exports.getAllExams = async (req, res) => {
    try {
        const exams = await Exam.find({ is_published: true, is_deleted: { $ne: true } })
            .select('title duration created_at parts')
            .lean();

        const examsWithMetadata = exams.map(exam => {
            let questionCount = 0;
            exam.parts.forEach(part => {
                part.groups.forEach(group => {
                    questionCount += group.questions.length;
                });
            });

            return {
                _id: exam._id,
                title: exam.title,
                duration: exam.duration,
                questionCount,
                createdAt: exam.created_at,
                tags: ['Full Test', `${questionCount} Questions`, `${exam.duration} Mins`]
            };
        });

        res.json({ success: true, exams: examsWithMetadata });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * Get single exam by ID
 */
exports.getExam = async (req, res) => {
    try {
        const exam = await Exam.findById(req.params.id);
        if (!exam) {
            return res.status(404).json({ success: false, message: 'Exam not found' });
        }
        res.json(exam);
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * Submit Exam - Calculate score and save result
 */
exports.submitExam = async (req, res) => {
    try {
        const { id } = req.params;
        const { userAnswers, duration } = req.body;
        const userId = req.user.id;

        // Fetch exam
        const exam = await Exam.findById(id);
        if (!exam) {
            return res.status(404).json({ success: false, message: 'Exam not found' });
        }

        // Calculate score
        let correctListening = 0;
        let correctReading = 0;
        let totalListening = 0;
        let totalReading = 0;

        exam.parts.forEach(part => {
            part.groups.forEach(group => {
                group.questions.forEach(question => {
                    const isListening = part.part_number <= 4;
                    const userAnswer = userAnswers[question._id.toString()];
                    const isCorrect = userAnswer === question.correct_answer;

                    if (isListening) {
                        totalListening++;
                        if (isCorrect) correctListening++;
                    } else {
                        totalReading++;
                        if (isCorrect) correctReading++;
                    }
                });
            });
        });

        // TOEIC score conversion (simplified)
        const calculateScore = (correct, total) => {
            if (total === 0) return 0;
            const percentage = correct / total;
            return Math.round(percentage * 495); // Max 495 per section
        };

        const listeningScore = calculateScore(correctListening, totalListening);
        const readingScore = calculateScore(correctReading, totalReading);
        const totalScore = listeningScore + readingScore;

        // Save result
        const result = new ExamResult({
            user_id: userId,
            exam_id: id,
            score_listening: listeningScore,
            score_reading: readingScore,
            total_score: totalScore,
            duration_seconds: duration,
            correct_count_listening: correctListening,
            correct_count_reading: correctReading,
            user_answers: userAnswers
        });

        await result.save();

        res.status(200).json({
            success: true,
            resultId: result._id,
            scores: {
                listening: listeningScore,
                reading: readingScore,
                total: totalScore
            },
            correctCounts: {
                listening: `${correctListening}/${totalListening}`,
                reading: `${correctReading}/${totalReading}`
            }
        });

    } catch (error) {
        console.error('Submit error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * Get exam result by ID
 */
exports.getExamResult = async (req, res) => {
    try {
        const { resultId } = req.params;
        const result = await ExamResult.findById(resultId)
            .populate('exam_id', 'title parts')
            .lean();

        if (!result) {
            return res.status(404).json({ success: false, message: 'Result not found' });
        }

        res.json({ success: true, result });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
