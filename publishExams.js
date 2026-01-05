const mongoose = require('mongoose');
require('dotenv').config();

const Exam = require('./models/Exam');

mongoose.connect(process.env.MONGODB_URI || process.env.MONGO_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

async function publishAllExams() {
    try {
        const result = await Exam.updateMany(
            { is_published: false },
            { $set: { is_published: true } }
        );

        console.log(`✅ Published ${result.modifiedCount} exams`);

        const allExams = await Exam.find().select('title is_published');
        console.log('\nAll exams:');
        allExams.forEach(exam => {
            console.log(`- ${exam.title}: ${exam.is_published ? 'Published ✓' : 'Unpublished ✗'}`);
        });

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

publishAllExams();
