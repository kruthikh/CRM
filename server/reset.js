require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const reset = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to DB');
    let user = await User.findOne({ email: 'admin@crm.com' });
    if (user) {
      user.password = 'admin1234';
      await user.save();
      console.log('Password reset to admin1234');
    } else {
      console.log('User not found. Creating one.');
      user = await User.create({
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@crm.com',
        password: 'admin1234',
        role: 'super_admin',
      });
      console.log('User created with admin1234');
    }
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
};

reset();
