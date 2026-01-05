const Exam = require('../models/Exam');
const { calculateScore } = require('../utils/scoreCalculator');

/*
 * RANDOM PRACTICE GENERATOR
 * GET /api/practice/generate?parts=[5]&limit=10
 */
exports.generatePractice = async (req, res) => {
    try {
        const parts = req.query.parts ? JSON.parse(req.query.parts) : [5]; // Default Part 5
        const limit = parseInt(req.query.limit) || 10;
        const mode = req.query.mode || 'random';

        if (!Array.isArray(parts)) {
            return res.status(400).json({ success: false, message: "Parts must be an array of numbers" });
        }

        // We need to support fetching both Single questions and Groups.
        // We will execute a robust aggregation pipeline.

        let questions = [];

        // 1. Determine "Single" structure parts vs "Group" structure parts
        // Single: Parts 1, 2, 5
        // Grouped: Parts 3, 4, 6, 7
        const singleParts = parts.filter(p => [1, 2, 5].includes(p));
        const groupedParts = parts.filter(p => [3, 4, 6, 7].includes(p));

        // -- PROCESS SINGLE QUESTIONS --
        if (singleParts.length > 0) {
            const singlePipeline = [
                { $match: { is_published: true, is_deleted: false } },
                { $unwind: "$parts" },
                { $match: { "parts.part_number": { $in: singleParts } } },
                { $unwind: "$parts.questions" },
                { $sample: { size: limit } }, // Random Sample
                {
                    $project: {
                        _id: "$parts.questions._id",
                        question_number: "$parts.questions.question_number",
                        text: "$parts.questions.text",
                        options: "$parts.questions.options",
                        image: "$parts.questions.image",
                        audio: "$parts.questions.audio",
                        correct_answer: "$parts.questions.correct_answer",
                        explanation: "$parts.questions.explanation",
                        part_number: "$parts.part_number",
                        type: "single"
                    }
                }
            ];

            const singleResults = await Exam.aggregate(singlePipeline);
            questions = [...questions, ...singleResults];
        }

        // -- PROCESS GROUPED QUESTIONS --
        if (groupedParts.length > 0) {
            // We need to sample GROUPS, not individual questions inside groups
            const groupPipeline = [
                { $match: { is_published: true, is_deleted: false } },
                { $unwind: "$parts" },
                { $match: { "parts.part_number": { $in: groupedParts } } },
                { $unwind: "$parts.groups" },
                { $sample: { size: limit } }, // Get 'limit' random groups
                {
                    $project: {
                        type: "group",
                        group_content: "$parts.groups.group_content",
                        questions: "$parts.groups.questions",
                        part_number: "$parts.part_number"
                    }
                }
            ];

            const groupedResults = await Exam.aggregate(groupPipeline);
            questions = [...questions, ...groupedResults];
        }

        // Shuffle the combined result (optional, but good if mixing parts)
        questions = questions.sort(() => Math.random() - 0.5);

        // Limit strictly to requested count if mixing over-generated items
        if (questions.length > limit) {
            questions = questions.slice(0, limit);
        }

        res.json({ success: true, count: questions.length, data: questions });

    } catch (error) {
        console.error("Practice Generation Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};
