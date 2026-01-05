const express = require('express');
const router = express.Router();
const practiceController = require('../controllers/practiceController');

// GET /api/practice/generate
router.get('/generate', practiceController.generatePractice);

module.exports = router;
