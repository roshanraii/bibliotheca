const express = require('express');
const router = express.Router();
const { borrowBook, returnBook, getMyBorrows, getAllBorrows, getDashboardStats } = require('../controllers/borrowController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.post('/books/:id/borrow', authenticate, borrowBook);
router.patch('/borrows/:borrowId/return', authenticate, returnBook);
router.get('/my-borrows', authenticate, getMyBorrows);
router.get('/admin/borrows', authenticate, adminOnly, getAllBorrows);
router.get('/admin/stats', authenticate, adminOnly, getDashboardStats);

module.exports = router;
