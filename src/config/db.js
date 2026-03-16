const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        // Use await instead of .then() for cleaner async flow
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`❌ Error: ${error.message}`);
        // Exit process with failure (1)
        process.exit(1);
    }
};

module.exports = connectDB;