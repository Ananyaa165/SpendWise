
const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const summarizeBudget = require('../utils/budgetSummary');

const getCurrentMonthRange = (date = new Date()) => {
  const start = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1)
  );
  const end = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1)
  );

  return { start, end };
};

const handleDashboardError = (res, error, operation) => {
  console.error(`Failed to ${operation} dashboard data:`, error);
  return res.status(500).json({
    success: false,
    message: `Unable to ${operation} dashboard data`
  });
};

const getSummary = async (req, res) => {
  try {
    const now = new Date();
    const { start, end } = getCurrentMonthRange(now);

    const todayStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    );
    const tomorrowStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)
    );

    const [transactionTotals, budgets, todayExpenses, transactionCount, recentTransactions] =
      await Promise.all([
        Transaction.aggregate([
          {
            $match: {
              userId: req.user._id,
              date: { $gte: start, $lt: end }
            }
          },
          {
            $group: {
              _id: '$type',
              totalPaise: { $sum: '$amountPaise' }
            }
          }
        ]),

        Budget.find({
          userId: req.user._id,
          year: now.getUTCFullYear(),
          month: now.getUTCMonth() + 1
        }).select('amountPaise'),

        Transaction.aggregate([
          {
            $match: {
              userId: req.user._id,
              type: 'expense',
              date: { $gte: todayStart, $lt: tomorrowStart }
            }
          },
          {
            $group: {
              _id: null,
              totalPaise: { $sum: '$amountPaise' }
            }
          }
        ]),

        Transaction.countDocuments({
          userId: req.user._id,
          date: { $gte: start, $lt: end }
        }),

        Transaction.find({
          userId: req.user._id,
          date: { $gte: start, $lt: end }
        })
          .sort({ date: -1, createdAt: -1 })
          .limit(5)
          .select('title amountPaise category type date')
          .lean()
      ]);

    const incomePaise =
      transactionTotals.find(total => total._id === 'income')?.totalPaise || 0;

    const expensesPaise =
      transactionTotals.find(total => total._id === 'expense')?.totalPaise || 0;

    const totalBudgetPaise = budgets.reduce(
      (sum, budget) => sum + budget.amountPaise,
      0
    );

    const todayExpensesPaise = todayExpenses[0]?.totalPaise || 0;

    return res.status(200).json({
      success: true,
      data: {
        incomePaise,
        expensesPaise,
        balancePaise: incomePaise - expensesPaise,
        todayExpensesPaise,
        transactionCount,
        recentTransactions,
        budget: budgets.length
          ? summarizeBudget(totalBudgetPaise, expensesPaise)
          : null
      }
    });
  } catch (error) {
    return handleDashboardError(res, error, 'retrieve summary');
  }
};

const getCategories = async (req, res) => {
  try {
    const { start, end } = getCurrentMonthRange();

    const categories = await Transaction.aggregate([
      {
        $match: {
          userId: req.user._id,
          type: 'expense',
          date: { $gte: start, $lt: end }
        }
      },
      {
        $group: {
          _id: '$category',
          amountPaise: { $sum: '$amountPaise' }
        }
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          amountPaise: 1
        }
      },
      { $sort: { category: 1 } }
    ]);

    return res.status(200).json({
      success: true,
      data: categories
    });
  } catch (error) {
    return handleDashboardError(res, error, 'retrieve category totals');
  }
};

const getMonthly = async (req, res) => {
  try {
    const now = new Date();

    const firstMonth = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1)
    );

    const end = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)
    );

    const monthlyTotals = await Transaction.aggregate([
      {
        $match: {
          userId: req.user._id,
          date: { $gte: firstMonth, $lt: end }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type'
          },
          totalPaise: { $sum: '$amountPaise' }
        }
      }
    ]);

    const totalsByMonth = new Map();

    for (const total of monthlyTotals) {
      const key = `${total._id.year}-${total._id.month}`;

      const monthTotals = totalsByMonth.get(key) || {
        incomePaise: 0,
        expensesPaise: 0
      };

      const field =
        total._id.type === 'income' ? 'incomePaise' : 'expensesPaise';

      monthTotals[field] = total.totalPaise;
      totalsByMonth.set(key, monthTotals);
    }

    const months = [];

    for (let offset = 0; offset < 6; offset += 1) {
      const monthDate = new Date(
        Date.UTC(
          firstMonth.getUTCFullYear(),
          firstMonth.getUTCMonth() + offset,
          1
        )
      );

      const year = monthDate.getUTCFullYear();
      const month = monthDate.getUTCMonth() + 1;
      const monthKey = `${year}-${month}`;
      const label = `${year}-${String(month).padStart(2, '0')}`;

      const monthTotals = totalsByMonth.get(monthKey) || {
        incomePaise: 0,
        expensesPaise: 0
      };

      months.push({
        month: label,
        ...monthTotals
      });
    }

    return res.status(200).json({
      success: true,
      data: months
    });
  } catch (error) {
    return handleDashboardError(res, error, 'retrieve monthly trends');
  }
};

module.exports = {
  getSummary,
  getCategories,
  getMonthly
};
