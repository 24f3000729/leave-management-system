const connectDB = require('./config/db');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config();

const runTest = async () => {
  try {
    console.log('Testing MongoDB connection...');
    await connectDB();
    console.log('✅ MongoDB Connection successful!');
    
    const User = require('./models/User');
    const count = await User.countDocuments();
    console.log(`👤 Current User count: ${count}`);
    
    await mongoose.connection.close();
    console.log('🔌 Connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    process.exit(1);
  }
};

runTest();
