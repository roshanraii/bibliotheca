const express = require('express');
const router = express.Router();
const { getBooks, getBook, createBook, updateBook, deleteBook, getGenres } = require('../controllers/bookController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.get('/', getBooks);
router.get('/genres', getGenres);
router.get('/:id', getBook);
router.post('/', authenticate, adminOnly, createBook);
router.put('/:id', authenticate, adminOnly, updateBook);
router.delete('/:id', authenticate, adminOnly, deleteBook);

module.exports = router;
