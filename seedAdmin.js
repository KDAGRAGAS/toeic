const mongoose = require('mongoose');
const dotenv = require('dotenv');
const fs = require('fs');
const User = require('./models/User');

dotenv.config();

const createAdmin = async () => {
    try {
        const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
        await mongoose.connect(uri);

        const adminEmail = 'admin@example.com';
        const password = 'admin';

        // FORCE DELETE
        await User.deleteOne({ email: adminEmail });

        // Create Fresh
        try {
            const user = await User.create({
                username: 'SuperAdmin',
                email: adminEmail,
                password: password,
                role: 'admin'
            });
            fs.writeFileSync('seed_result.txt', 'SUCCESS: ' + user._id);
        } catch (createError) {
            fs.writeFileSync('seed_error.txt', JSON.stringify(createError, Object.getOwnPropertyNames(createError)));
            throw createError;
        }

        process.exit();
    } catch (error) {
        fs.writeFileSync('seed_fatal.txt', error.toString());
        process.exit(1);
    }
};

createAdmin();
