const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const examController = require('../controllers/examController');
const { protect, admin } = require('../middleware/authMiddleware');

// --- DASHBOARD STATS ---
router.get('/stats', protect, admin, adminController.getDashboardStats);

// --- USER MANAGEMENT ---
router.get('/users', protect, admin, adminController.getUsers);
router.patch('/users/:id/ban', protect, admin, adminController.toggleUserBan);

// --- EXAM MANAGEMENT ---
// IMPORTANT: examController functions must be defined before mounting
if (examController.getAdminExams) {
    router.get('/exams', protect, admin, examController.getAdminExams);
    router.patch('/exams/:id', protect, admin, examController.updateExam);
    router.patch('/exams/:id/status', protect, admin, examController.updateExamStatus);
    router.delete('/exams/:id', protect, admin, examController.deleteExam);
} else {
    console.error("Exam Controller functions missing. Route mount skipped.");
}

module.exports = router;
