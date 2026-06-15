// expenseRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const expenseController = require('../controllers/expenseController');

router.use(authMiddleware);

router.get('/summary', expenseController.getExpenseSummary);
router.post('/', expenseController.addExpense);
router.put('/splits/:id/pay', expenseController.markSplitPaid);
router.get('/group/:groupId', expenseController.getGroupExpenses);

module.exports = router;
