const express = require('express');

const {
  getSummary,
  getCategories,
  getMonthly
} = require('../controllers/dashboardController');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/summary', getSummary);
router.get('/categories', getCategories);
router.get('/monthly', getMonthly);

module.exports = router;
