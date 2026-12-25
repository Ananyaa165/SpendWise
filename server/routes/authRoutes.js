
const express = require('express');
const { body, validationResult } = require('express-validator');

const {
  registerUser,
  loginUser,
  getCurrentUser
} = require('../controllers/authController');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

// Validation middleware
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg
      }))
    });
  }

  next();
};

// Registration API
router.post(
  '/register',
  [
    body('name')
      .exists()
      .withMessage('Name is required')
      .bail()
      .isString()
      .withMessage('Name must be text')
      .bail()
      .trim()
      .notEmpty()
      .withMessage('Name is required')
      .isLength({ min: 2, max: 50 })
      .withMessage('Name must be between 2 and 50 characters'),

    body('email')
      .exists()
      .withMessage('Email is required')
      .bail()
      .isString()
      .withMessage('Email must be text')
      .bail()
      .trim()
      .isEmail()
      .withMessage('Please enter a valid email address')
      .normalizeEmail(),

    body('password')
      .exists()
      .withMessage('Password is required')
      .bail()
      .isString()
      .withMessage('Password must be text')
      .bail()
      .notEmpty()
      .withMessage('Password is required')
      .bail()
      .isLength({ min: 8 })
      .withMessage('Password must contain at least 8 characters')
  ],
  validateRequest,
  registerUser
);

// Login API
router.post(
  '/login',
  [
    body('email')
      .exists()
      .withMessage('Email is required')
      .bail()
      .isString()
      .withMessage('Email must be text')
      .bail()
      .trim()
      .isEmail()
      .withMessage('Please enter a valid email address')
      .normalizeEmail(),

    body('password')
      .exists()
      .withMessage('Password is required')
      .bail()
      .isString()
      .withMessage('Password must be text')
      .bail()
      .notEmpty()
      .withMessage('Password is required')
  ],
  validateRequest,
  loginUser
);

router.get('/me', protect, getCurrentUser);

module.exports = router;
