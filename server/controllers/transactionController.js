const Transaction = require('../models/Transaction');

const handleTransactionError = (res, error, operation) => {
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid transaction data'
    });
  }

  console.error(`Failed to ${operation} transaction:`, error);
  return res.status(500).json({
    success: false,
    message: `Unable to ${operation} transaction`
  });
};

const createTransaction = async (req, res) => {
  try {
    const transactionData = {
      userId: req.user._id,
      title: req.body.title,
      amountPaise: req.body.amountPaise,
      type: req.body.type,
      category: req.body.category
    };

    for (const field of ['paymentMethod', 'date', 'description']) {
      if (req.body[field] !== undefined) {
        transactionData[field] = req.body[field];
      }
    }

    const transaction = await Transaction.create(transactionData);

    return res.status(201).json({
      success: true,
      data: transaction
    });
  } catch (error) {
    return handleTransactionError(res, error, 'create');
  }
};

const getTransactions = async (req, res) => {
  try {
    const {
      category,
      type,
      paymentMethod,
      startDate,
      endDate,
      search,
      minAmountPaise,
      maxAmountPaise,
      sort = 'desc'
    } = req.query;
    const filter = { userId: req.user._id };

    if (category) filter.category = category;
    if (type) filter.type = type;
    if (paymentMethod) filter.paymentMethod = paymentMethod;

    if (startDate || endDate) {
      const dateFilter = {};

      if (startDate) dateFilter.$gte = new Date(startDate);
      if (endDate) {
        dateFilter.$lte = new Date(endDate);
        if (/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
          dateFilter.$lte.setUTCHours(23, 59, 59, 999);
        }
      }

      if (dateFilter.$gte && dateFilter.$lte && dateFilter.$gte > dateFilter.$lte) {
        return res.status(400).json({
          success: false,
          message: 'startDate must be earlier than or equal to endDate'
        });
      }

      filter.date = dateFilter;
    }

    if (search) {
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.title = { $regex: escapedSearch, $options: 'i' };
    }

    if (minAmountPaise || maxAmountPaise) {
      filter.amountPaise = {};
      if (minAmountPaise) filter.amountPaise.$gte = Number(minAmountPaise);
      if (maxAmountPaise) filter.amountPaise.$lte = Number(maxAmountPaise);

      if (
        filter.amountPaise.$gte !== undefined &&
        filter.amountPaise.$lte !== undefined &&
        filter.amountPaise.$gte > filter.amountPaise.$lte
      ) {
        return res.status(400).json({
          success: false,
          message: 'minAmountPaise must not exceed maxAmountPaise'
        });
      }
    }

    const transactions = await Transaction.find(filter).sort({
      date: sort === 'asc' ? 1 : -1
    });

    return res.status(200).json({
      success: true,
      count: transactions.length,
      data: transactions
    });
  } catch (error) {
    return handleTransactionError(res, error, 'retrieve');
  }
};

const getTransactionById = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: transaction
    });
  } catch (error) {
    return handleTransactionError(res, error, 'retrieve');
  }
};

const updateTransaction = async (req, res) => {
  try {
    const allowedFields = [
      'title',
      'amountPaise',
      'type',
      'category',
      'paymentMethod',
      'date',
      'description'
    ];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one transaction field must be provided'
      });
    }

    const transaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: transaction
    });
  } catch (error) {
    return handleTransactionError(res, error, 'update');
  }
};

const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully'
    });
  } catch (error) {
    return handleTransactionError(res, error, 'delete');
  }
};

module.exports = {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction
};
