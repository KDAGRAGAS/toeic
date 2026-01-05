const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'secret123', { expiresIn: '30d' });
};

// REGISTER
exports.registerUser = async (req, res) => {
    const { username, email, password } = req.body;

    try {
        const userExists = await User.findOne({ email });
        if (userExists) return res.status(400).json({ message: 'User already exists' });

        const user = await User.create({ username, email, password });

        if (user) {
            res.status(201).json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// LOGIN
exports.loginUser = async (req, res) => {
    const { email, password } = req.body;
    console.log("Login attempt:", { email, password });

    try {
        const user = await User.findOne({ email });
        console.log("User found:", user ? "YES" : "NO");

        if (user) {
            console.log("User role:", user.role);
            console.log("Stored hash:", user.password);
            const isMatch = await user.matchPassword(password);
            console.log("Password match:", isMatch);

            if (isMatch) {
                res.json({
                    _id: user._id,
                    username: user.username,
                    email: user.email,
                    role: user.role,
                    token: generateToken(user._id),
                });
                return;
            }
        }

        console.log("Login failed: Invalid credentials");
        res.status(401).json({ message: 'Invalid email or password' });

    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ message: error.message });
    }
};


// GET PROFILE
exports.getUserProfile = async (req, res) => {
    // Middleware should attach req.user
    const user = await User.findById(req.user._id);
    if (user) {
        res.json({
            _id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
            history: user.history
        });
    } else {
        res.status(404).json({ message: 'User not found' });
    }
};
