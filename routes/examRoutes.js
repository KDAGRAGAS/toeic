const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const examController = require('../controllers/examController');
const { protect, admin } = require('../middleware/authMiddleware');

// Configure Multer for temp storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, './uploads/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

const cpUpload = upload.fields([
    { name: 'excel', maxCount: 1 },
    { name: 'zip', maxCount: 1 }
]);

// --- ROUTES ---

// Admin Import (Protected)
router.post('/import', protect, admin, cpUpload, examController.importExam);

// Public/User Routes
router.get('/', examController.getAllExams);
router.get('/:id', examController.getExam);

// Exam Submission (Protected)
router.post('/:id/submit', protect, examController.submitExam);
router.get('/results/:resultId', protect, examController.getExamResult);

// Manual Exam Creation (Protected - Admin)
const manualExamController = require('../controllers/manualExamController');
router.post('/manual', protect, admin, manualExamController.createManualExam);

module.exports = router;
