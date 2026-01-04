const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const examController = require('../controllers/examController');

// Configure Multer for temp storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Ensure 'uploads' directory exists or use specific temp dir
        // For simplicity, using system temp or a local 'uploads' folder
        // We'll trust the controller handles the file paths provided
        cb(null, './');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// Define the fields expected
const cpUpload = upload.fields([
    { name: 'excel', maxCount: 1 },
    { name: 'zip', maxCount: 1 }
]);

// Route: POST /api/exams/import
router.post('/import', cpUpload, examController.importExam);

module.exports = router;
