require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

async function run() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to DB:', mongoose.connection.name);
    
    const user = await User.findOne({ email: 'admin@crm.com' }).select('+password');
    if (!user) {
      console.log('User admin@crm.com not found!');
      process.exit(1);
    }
    
    console.log('User found:', {
      id: user._id,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      deletedAt: user.deletedAt
    });
    
    const isMatch = await bcrypt.compare('admin1234', user.password);
    console.log('Password comparison with "admin1234":', isMatch);
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
}
run();
