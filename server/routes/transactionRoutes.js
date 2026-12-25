const express = require('express');
const { body, param, query, validationResult } = require('express-validator');

const {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction
} = require('../controllers/transactionController');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

const categories = [
  'Food & Groceries',
  'Transportation',
  'Shopping',
  'Education',
  'Entertainment',
  'Healthcare',
  'Bills & Utilities',
  'Other'
];
const paymentMethods = ['cash', 'upi', 'card', 'bank_transfer', 'other'];
const transactionTypes = ['income', 'expense'];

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

const validateTransactionId = [
  param('id')
    .isMongoId()
    .withMessage('Transaction ID must be a valid MongoDB ID')
];

const createValidation = [
  body('title')
    .exists()
    .withMessage('Title is required')
    .bail()
    .isString()
    .withMessage('Title must be text')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),
  body('amountPaise')
    .exists()
    .withMessage('Amount is required')
    .bail()
    .isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
    .withMessage('Amount must be a positive whole number of paise')
    .toInt(),
  body('type')
    .exists()
    .withMessage('Transaction type is required')
    .bail()
    .isIn(transactionTypes)
    .withMessage('Type must be income or expense'),
  body('category')
    .exists()
    .withMessage('Category is required')
    .bail()
    .isString()
    .withMessage('Category must be text')
    .bail()
    .trim()
    .isIn(categories)
    .withMessage('Please select a valid transaction category'),
  body('paymentMethod')
    .optional()
    .isString()
    .withMessage('Payment method must be text')
    .bail()
    .isIn(paymentMethods)
    .withMessage('Please select a valid payment method'),
  body('date')
    .optional()
    .isISO8601({ strict: true })
    .withMessage('Date must be a valid ISO 8601 date')
    .bail()
    .toDate(),
  body('description')
    .optional()
    .isString()
    .withMessage('Description must be text')
    .bail()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters')
];

const updateValidation = [
  body('title')
    .optional()
    .isString()
    .withMessage('Title must be text')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),
  body('amountPaise')
    .optional()
    .isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
    .withMessage('Amount must be a positive whole number of paise')
    .toInt(),
  body('type')
    .optional()
    .isIn(transactionTypes)
    .withMessage('Type must be income or expense'),
  body('category')
    .optional()
    .isString()
    .withMessage('Category must be text')
    .bail()
    .trim()
    .isIn(categories)
    .withMessage('Please select a valid transaction category'),
  body('paymentMethod')
    .optional()
    .isString()
    .withMessage('Payment method must be text')
    .bail()
    .isIn(paymentMethods)
    .withMessage('Please select a valid payment method'),
  body('date')
    .optional()
    .isISO8601({ strict: true })
    .withMessage('Date must be a valid ISO 8601 date')
    .bail()
    .toDate(),
  body('description')
    .optional()
    .isString()
    .withMessage('Description must be text')
    .bail()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters')
];

const listValidation = [
  query('category')
    .optional()
    .isString()
    .withMessage('Category must be text')
    .bail()
    .isIn(categories)
    .withMessage('Please select a valid transaction category'),
  query('type')
    .optional()
    .isString()
    .withMessage('Type must be text')
    .bail()
    .isIn(transactionTypes)
    .withMessage('Type must be income or expense'),
  query('paymentMethod')
    .optional()
    .isString()
    .withMessage('Payment method must be text')
    .bail()
    .isIn(paymentMethods)
    .withMessage('Please select a valid payment method'),
  query('startDate')
    .optional()
    .isISO8601({ strict: true })
    .withMessage('startDate must be a valid ISO 8601 date'),
  query('endDate')
    .optional()
    .isISO8601({ strict: true })
    .withMessage('endDate must be a valid ISO 8601 date'),
  query('search')
    .optional()
    .isString()
    .withMessage('Search term must be text')
    .bail()
    .isLength({ max: 100 })
    .withMessage('Search term cannot exceed 100 characters'),
  query('minAmountPaise')
    .optional()
    .isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
    .withMessage('Minimum amount must be a positive whole number of paise'),
  query('maxAmountPaise')
    .optional()
    .isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
    .withMessage('Maximum amount must be a positive whole number of paise'),
  query('sort')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort must be asc or desc')
];

router
  .route('/')
  .post(protect, createValidation, validateRequest, createTransaction)
  .get(protect, listValidation, validateRequest, getTransactions);

router
  .route('/:id')
  .get(protect, validateTransactionId, validateRequest, getTransactionById)
  .put(
    protect,
    validateTransactionId,
    updateValidation,
    validateRequest,
    updateTransaction
  )
  .delete(protect, validateTransactionId, validateRequest, deleteTransaction);

module.exports = router;
