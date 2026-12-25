const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const createToken = userId => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '7d'
  });
};

const getSafeUser = user => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email
});

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists'
      });
    }

    const user = new User({
      name,
      email,
      password: await bcrypt.hash(password, 12)
    });
    const token = createToken(user._id.toString());

    await user.save();

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      token,
      user: getSafeUser(user)
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists'
      });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    console.error('User registration failed:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to register user'
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const token = createToken(user._id.toString());

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: getSafeUser(user)
    });
  } catch (error) {
    console.error('User login failed:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to log in'
    });
  }
};

const getCurrentUser = (req, res) => {
  return res.status(200).json({
    success: true,
    user: getSafeUser(req.user)
  });
};

module.exports = { registerUser, loginUser, getCurrentUser };
