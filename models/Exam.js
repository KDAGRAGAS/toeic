const mongoose = require('mongoose');

// -----------------------------------------------------------------------------
// Sub-Schema: Resource
// Represents a single resource (audio, image, or text passage)
// -----------------------------------------------------------------------------
const ResourceSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['audio', 'image', 'text'],
        required: true
    },
    url: {
        type: String, // Cloudinary URL for audio/image
        default: null
    },
    content: {
        type: String, // Raw text for reading passages
        default: null
    },
    filename: {
        type: String, // Original filename for reference
        default: null
    }
}, { _id: false });

// -----------------------------------------------------------------------------
// Sub-Schema: Question
// Represents a single question within a group
// -----------------------------------------------------------------------------
const QuestionSchema = new mongoose.Schema({
    question_number: {
        type: Number,
        required: true
    },
    text: {
        type: String,
        default: '' // Some questions (Part 1, 2) may not have text
    },
    options: {
        type: [String],
        validate: {
            validator: function (v) {
                return v && (v.length === 3 || v.length === 4);
            },
            message: 'Options must contain 3 or 4 items'
        },
        required: true
    },
    correct_answer: {
        type: String,
        enum: ['A', 'B', 'C', 'D'],
        required: true
    },
    explanation: {
        type: String,
        default: ''
    }
}, { _id: true });

// -----------------------------------------------------------------------------
// Sub-Schema: Item Group
// The core unit: groups questions with their shared resources
// -----------------------------------------------------------------------------
const ItemGroupSchema = new mongoose.Schema({
    group_id: {
        type: String,
        required: true // e.g., "G_101", "G_102" for Excel mapping
    },
    // ARRAY of resources to support:
    // - Part 1,2,5: 1 resource (image/audio)
    // - Part 3,4: 1 audio
    // - Part 6: 1 text passage
    // - Part 7: 1-3 passages (single/double/triple)
    resources: {
        type: [ResourceSchema],
        default: []
    },
    questions: {
        type: [QuestionSchema],
        required: true,
        validate: {
            validator: function (v) {
                return v && v.length > 0;
            },
            message: 'Each group must have at least one question'
        }
    }
}, { _id: true });

// -----------------------------------------------------------------------------
// Sub-Schema: Part
// Represents one of the 7 TOEIC parts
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
        required: true
    },
    directions: {
        type: String,
        default: ''
    },
    // GLOBAL AUDIO for Listening Parts (1-4)
    // This is the 45-minute audio file that contains all listening sections
    global_audio: {
        type: String, // Cloudinary URL
        default: null
    },
    // Array of item groups
    groups: {
        type: [ItemGroupSchema],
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
    description: {
        type: String,
        default: ''
    },
    duration: {
        type: Number,
        default: 120 // minutes
    },
    is_published: {
        type: Boolean,
        default: false
    },
    is_deleted: {
        type: Boolean,
        default: false
    },
    created_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    parts: {
        type: [PartSchema],
        validate: {
            validator: function (v) {
                return v && v.length > 0;
            },
            message: 'Exam must have at least one part'
        }
    }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// -----------------------------------------------------------------------------
// Virtual: Total Question Count
// -----------------------------------------------------------------------------
ExamSchema.virtual('total_questions').get(function () {
    let count = 0;
    this.parts.forEach(part => {
        part.groups.forEach(group => {
            count += group.questions.length;
        });
    });
    return count;
});

// -----------------------------------------------------------------------------
// Methods
// -----------------------------------------------------------------------------
ExamSchema.methods.getQuestionById = function (questionId) {
    for (const part of this.parts) {
        for (const group of part.groups) {
            const question = group.questions.id(questionId);
            if (question) return question;
        }
    }
    return null;
};

// -----------------------------------------------------------------------------
// Export
// -----------------------------------------------------------------------------
module.exports = mongoose.model('Exam', ExamSchema);
