const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');

process.on('uncaughtException', err => {
  console.log('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.log(err.name, err.message, err.stack);
  process.exit(1);
});

dotenv.config();

connectDB().then(async () => {
  // Seed default manager account if empty
  try {
    const managerExists = await User.findOne({ type: 'manager' });
    if (!managerExists) {
      await User.create({
        name: 'System Manager',
        email: 'manager@company.com',
        password: 'admin',
        type: 'manager',
        department: 'Human Resources',
        designation: 'HR Lead',
        isActive: true,
      });
      console.log('🤖 Auto-seeded default manager credentials: manager@company.com / admin');
    }
  } catch (err) {
    console.error('❌ Failed to seed default manager:', err.message);
  }
});

const app = require('./app');

const port = process.env.PORT || 5000;
const server = app.listen(port, () => {
  console.log(`Server running on port ${port} in ${process.env.NODE_ENV || 'development'} mode`);
});

process.on('unhandledRejection', err => {
  console.log('UNHANDLED REJECTION! 💥 Shutting down...');
  console.log(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});
