const mongoose = require('mongoose');

// -----------------------------------------------------------------------------
// Sub-Schema: Question
// Represents a single question.
// Used directly in Parts 1, 2, 5.
// Used inside "Groups" for Parts 3, 4, 6, 7.
// -----------------------------------------------------------------------------
const QuestionSchema = new mongoose.Schema({
  question_number: {
    type: Number,
    required: true
  },
  text: {
    type: String,
    trim: true,
    default: null // Optional: Some questions (like Part 1, 2) rely solely on media
  },
  image: {
    type: String, // Cloudinary URL
    default: null
  },
  audio: {
    type: String, // Cloudinary URL (Specific to the question, mostly Part 1)
    default: null
  },
  options: {
    type: [String], // Expecting array of 3 or 4 strings. Index 0->A, 1->B, 2->C, 3->D
    validate: {
      validator: function (v) {
        // Part 2 has 3 options (A-C), others have 4 (A-D)
        return v && (v.length === 3 || v.length === 4);
      },
      message: 'Options array must contain 3 or 4 items.'
    },
    required: true
  },
  correct_answer: {
    type: String,
    enum: ['A', 'B', 'C', 'D'],
    required: true
  },
  explanation: {
    type: String, // Explaining why the answer is correct
    default: ''
  }
}, { _id: true }); // Keep _id for tracking results later

// -----------------------------------------------------------------------------
// Sub-Schema: Group
// Represents a grouping of questions sharing a common resource.
// Used in Parts 3, 4, 6, 7.
// -----------------------------------------------------------------------------
const GroupSchema = new mongoose.Schema({
  // Common content for the group
  group_content: {
    audio: {
      type: String, // Cloudinary URL (Parts 3, 4)
      default: null
    },
    image: {
      type: String, // Cloudinary URL (Parts 6, 7 - if passage is an image)
      default: null
    },
    text: {
      type: String, // Reading passage text (Parts 6, 7)
      default: null
    }
  },
  questions: [QuestionSchema]
}, { _id: true });

// -----------------------------------------------------------------------------
// Sub-Schema: Part
// Represents one of the 7 parts of the TOEIC exam.
// -----------------------------------------------------------------------------
const PartSchema = new mongoose.Schema({
  part_number: {
    type: Number,
    required: true,
    min: 1,
    max: 7
  },
  title: {
    type: String,
    required: true,
    trim: true // e.g., "Part 1: Photographs"
  },
  directions: {
    type: String,
    default: '' // Instructions read/shown before the part
  },

  // To distinguish structuring
  type: {
    type: String,
    enum: ['single', 'grouped'],
    required: true
  },

  // For "Single Question Parts" (1, 2, 5)
  // These parts have a direct list of isolated questions.
  questions: {
    type: [QuestionSchema],
    default: []
  },

  // For "Grouped Question Parts" (3, 4, 6, 7)
  // These parts have questions grouped by conversation or passage.
  groups: {
    type: [GroupSchema],
    default: []
  }
}, { _id: true });

// -----------------------------------------------------------------------------
// Main Schema: Exam
// -----------------------------------------------------------------------------
const ExamSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  listening_audio: {
    type: String, // Global audio for Parts 1-4
    default: null
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  duration: {
    type: Number,
    default: 120 // Duration in minutes
  },
  total_score: {
    type: Number,
    default: 990 // Standard TOEIC score
  },

  // The 7 Parts
  parts: {
    type: [PartSchema],
    validate: {
      validator: function (v) {
        // Allows empty array for initial creation, but warns if not 7 when populated
        return v.length === 0 || v.length === 7;
      },
      message: 'A complete TOEIC Exam must have exactly 7 parts.'
    }
  },

  // Metadata
  is_published: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

module.exports = mongoose.model('Exam', ExamSchema);
