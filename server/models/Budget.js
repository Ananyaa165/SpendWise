
const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required']
    },

    category: {
      type: String,
      required: [true, 'Budget category is required'],
      trim: true
    },

    amountPaise: {
      type: Number,
      required: [true, 'Budget amount is required'],
      min: [1, 'Budget must be greater than zero'],
      validate: {
        validator: Number.isSafeInteger,
        message: 'Budget must be a valid whole number of paise'
      }
    },

    month: {
      type: Number,
      required: [true, 'Month is required'],
      min: [1, 'Month must be between 1 and 12'],
      max: [12, 'Month must be between 1 and 12']
    },

    year: {
      type: Number,
      required: [true, 'Year is required'],
      min: [2020, 'Invalid budget year'],
      max: [2100, 'Invalid budget year']
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate budgets for the same category and month
budgetSchema.index(
  { userId: 1, category: 1, month: 1, year: 1 },
  { unique: true }
);

module.exports = mongoose.model('Budget', budgetSchema);
