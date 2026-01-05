const mongoose = require('mongoose');

const ExamResultSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    exam_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Exam',
        required: true
    },
    // Scores
    score_listening: {
        type: Number,
        required: true,
        min: 0,
        max: 495
    },
    score_reading: {
        type: Number,
        required: true,
        min: 0,
        max: 495
    },
    total_score: {
        type: Number,
        required: true,
        min: 0,
        max: 990
    },
    // Metadata
    duration_seconds: {
        type: Number,
        default: 0
    },
    submitted_at: {
        type: Date,
        default: Date.now
    },
    // Detailed Analytics
    correct_count_listening: {
        type: Number,
        default: 0
    },
    correct_count_reading: {
        type: Number,
        default: 0
    },
    // User Answers Map (Stores what the user selected)
    // Key: Question ID (String), Value: Selected Option (A, B, C, D)
    user_answers: {
        type: Map,
        of: String
    }
});

module.exports = mongoose.model('ExamResult', ExamResultSchema);
