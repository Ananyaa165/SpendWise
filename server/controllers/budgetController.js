
const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const summarizeBudget = require('../utils/budgetSummary');

const handleBudgetError = (res, error, operation) => {
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'A budget already exists for this month'
    });
  }

  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid budget data'
    });
  }

  console.error(`Failed to ${operation} budget:`, error);
  return res.status(500).json({
    success: false,
    message: `Unable to ${operation} budget`
  });
};

const getBudgetSummary = async (budget) => {
  const startDate = new Date(Date.UTC(budget.year, budget.month - 1, 1));
  const endDate = new Date(Date.UTC(budget.year, budget.month, 1));

  const [spending = { totalPaise: 0 }] = await Transaction.aggregate([
    {
      $match: {
        userId: budget.userId,
        type: 'expense',
        date: { $gte: startDate, $lt: endDate }
      }
    },
    {
      $group: {
        _id: null,
        totalPaise: { $sum: '$amountPaise' }
      }
    }
  ]);

  const summary = summarizeBudget(
    budget.amountPaise,
    spending.totalPaise
  );

  return {
    budget,
    spentPaise: summary.spentPaise,
    remainingPaise: summary.remainingPaise,
    utilizationPercent: summary.utilizationPercentage,
    status: summary.status
  };
};

const setMonthlyBudget = async (req, res) => {
  try {
    const { year, month } = req.params;

    const budget = await Budget.findOneAndUpdate(
      {
        userId: req.user._id,
        year: Number(year),
        month: Number(month)
      },
      {
        $set: {
          amountPaise: req.body.amountPaise
        },
        $setOnInsert: {
          userId: req.user._id,
          year: Number(year),
          month: Number(month)
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    return res.status(200).json({
      success: true,
      data: await getBudgetSummary(budget)
    });
  } catch (error) {
    return handleBudgetError(res, error, 'save');
  }
};

const getCurrentBudget = async (req, res) => {
  try {
    const now = new Date();

    const budget = await Budget.findOne({
      userId: req.user._id,
      year: now.getUTCFullYear(),
      month: now.getUTCMonth() + 1
    });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'No budget is set for the current month'
      });
    }

    return res.status(200).json({
      success: true,
      data: await getBudgetSummary(budget)
    });
  } catch (error) {
    return handleBudgetError(res, error, 'retrieve');
  }
};

const getMonthlyBudget = async (req, res) => {
  try {
    const budget = await Budget.findOne({
      userId: req.user._id,
      year: Number(req.params.year),
      month: Number(req.params.month)
    });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'No budget is set for the selected month'
      });
    }

    return res.status(200).json({
      success: true,
      data: await getBudgetSummary(budget)
    });
  } catch (error) {
    return handleBudgetError(res, error, 'retrieve');
  }
};

module.exports = {
  setMonthlyBudget,
  getCurrentBudget,
  getMonthlyBudget
};
