const User = require('../models/User');
const Exam = require('../models/Exam');
const ExamResult = require('../models/ExamResult');
const moment = require('moment');

// --- ANALYTICS MODULE ---

exports.getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({ role: 'user' });
        const totalExams = await ExamResult.countDocuments();

        // Daily Activity (Last 7 Days)
        const last7Days = moment().subtract(6, 'days').startOf('day');
        const dailyActivity = await ExamResult.aggregate([
            { $match: { submitted_at: { $gte: last7Days.toDate() } } },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$submitted_at" } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Score Distribution
        const scoreDistribution = await ExamResult.aggregate([
            {
                $bucket: {
                    groupBy: "$total_score",
                    boundaries: [0, 450, 700, 991],
                    default: "Other",
                    output: { count: { $sum: 1 } }
                }
            }
        ]);

        res.json({
            success: true,
            stats: {
                totalUsers,
                totalExams,
                dailyActivity,
                scoreDistribution
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- USER MODULE ---

exports.getUsers = async (req, res) => {
    try {
        // Simple list with stats
        // Aggregate to get exams_taken_count
        const users = await User.aggregate([
            { $match: { role: 'user' } },
            {
                $lookup: {
                    from: 'examresults',
                    localField: '_id',
                    foreignField: 'user_id',
                    as: 'results'
                }
            },
            {
                $project: {
                    username: 1,
                    email: 1,
                    role: 1,
                    is_banned: 1,
                    createdAt: 1,
                    exams_taken_count: { $size: "$results" }
                }
            },
            { $sort: { createdAt: -1 } }
        ]);

        res.json({ success: true, users });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.toggleUserBan = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        user.is_banned = !user.is_banned;
        await user.save();

        res.json({ success: true, is_banned: user.is_banned });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
