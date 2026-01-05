require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const examRoutes = require('./routes/examRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database Connection
if (process.env.MONGODB_URI) {
    mongoose.connect(process.env.MONGODB_URI)
        .then(() => console.log('Connected to MongoDB'))
        .catch((err) => console.error('MongoDB connection error:', err));
} else {
    console.warn("MONGODB_URI is not defined in .env");
}

// Routes
app.use('/api/exams', examRoutes);
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/practice', require('./routes/practiceRoutes'));

// Base Route
app.get('/', (req, res) => {
    res.send('TOEIC Platform Backend API is running.');
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
