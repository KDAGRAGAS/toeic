const Exam = require('../models/Exam');

// Create Exam Manually (from Manual Builder UI)
exports.createManualExam = async (req, res) => {
    try {
        const { title, duration, parts } = req.body;

        if (!title || !parts || parts.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Title and at least one part with questions are required.'
            });
        }

        // Part titles mapping
        const partTitles = {
            1: 'Part 1: Photographs',
            2: 'Part 2: Question-Response',
            3: 'Part 3: Conversations',
            4: 'Part 4: Talks',
            5: 'Part 5: Incomplete Sentences',
            6: 'Part 6: Text Completion',
            7: 'Part 7: Reading Comprehension'
        };

        // Transform to Exam schema format
        const examData = {
            title,
            duration: duration || 120,
            is_published: false, // Default to unpublished for manual exams
            parts: parts.map(part => {
                const partNum = part.part_number;
                const isSingleType = [1, 2, 5].includes(partNum);

                return {
                    part_number: partNum,
                    title: partTitles[partNum] || `Part ${partNum}`,
                    type: isSingleType ? 'single' : 'grouped',
                    directions: '',
                    questions: isSingleType ? part.questions.map(q => ({
                        question_number: q.question_number,
                        text: q.text,
                        options: q.options,
                        correct_answer: q.correct_answer,
                        explanation: q.explanation || '',
                        image: q.image || null,
                        audio: q.audio || null
                    })) : [],
                    groups: !isSingleType ? [{
                        group_content: {
                            text: '',
                            audio: null,
                            image: null
                        },
                        questions: part.questions.map(q => ({
                            question_number: q.question_number,
                            text: q.text,
                            options: q.options,
                            correct_answer: q.correct_answer,
                            explanation: q.explanation || '',
                            image: q.image || null,
                            audio: q.audio || null
                        }))
                    }] : []
                };
            })
        };

        const exam = await Exam.create(examData);

        res.status(201).json({
            success: true,
            message: 'Exam created successfully',
            examId: exam._id
        });

    } catch (error) {
        console.error('Manual exam creation error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
