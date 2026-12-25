const express = require('express');
const { body, param, validationResult } = require('express-validator');

const {
  setMonthlyBudget,
  getCurrentBudget,
  getMonthlyBudget
} = require('../controllers/budgetController');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Invalid request data',
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg
      }))
    });
  }

  return next();
};

router.get('/current', protect, getCurrentBudget);

router.get(
  '/:year/:month',
  protect,
  [
    param('year')
      .isInt({ min: 2020, max: 2100 })
      .withMessage('Year must be between 2020 and 2100')
      .toInt(),
    param('month')
      .isInt({ min: 1, max: 12 })
      .withMessage('Month must be between 1 and 12')
      .toInt()
  ],
  validateRequest,
  getMonthlyBudget
);

router.put(
  '/:year/:month',
  protect,
  [
    param('year')
      .isInt({ min: 2020, max: 2100 })
      .withMessage('Year must be between 2020 and 2100')
      .toInt(),
    param('month')
      .isInt({ min: 1, max: 12 })
      .withMessage('Month must be between 1 and 12')
      .toInt(),
    body('amountPaise')
      .exists()
      .withMessage('Budget amount is required')
      .bail()
      .isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
      .withMessage('Budget must be a positive whole number of paise')
      .toInt()
  ],
  validateRequest,
  setMonthlyBudget
);

module.exports = router;
