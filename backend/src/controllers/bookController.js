const { getPool } = require('../config/db');

const getBooks = async (req, res) => {
  const { search, genre, page = 1, limit = 12 } = req.query;
  const offset = (page - 1) * limit;
  let where = [], params = [];
  if (search) { where.push('(title LIKE ? OR author LIKE ? OR isbn LIKE ?)'); params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
  if (genre) { where.push('genre = ?'); params.push(genre); }
  const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  try {
    const pool = getPool();
    const [books] = await pool.query(`SELECT * FROM books ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`, [...params, parseInt(limit), parseInt(offset)]);
    const [[{ total }]] = await pool.query(`SELECT COUNT(*) as total FROM books ${whereClause}`, params);
    res.json({ books, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const getBook = async (req, res) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM books WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Book not found' });
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

const createBook = async (req, res) => {
  const { title, author, isbn, genre, publisher, published_year, total_copies, cover_url, description } = req.body;
  try {
    const pool = getPool();
    const copies = parseInt(total_copies) || 1;
    const [result] = await pool.query(
      `INSERT INTO books (title, author, isbn, genre, publisher, published_year, total_copies, available_copies, cover_url, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, author, isbn || null, genre || null, publisher || null, published_year || null, copies, copies, cover_url || null, description || null]
    );
    const [rows] = await pool.query('SELECT * FROM books WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'ISBN already exists' });
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const updateBook = async (req, res) => {
  const { title, author, isbn, genre, publisher, published_year, total_copies, cover_url, description } = req.body;
  try {
    const pool = getPool();
    const [existing] = await pool.query('SELECT * FROM books WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ message: 'Book not found' });
    const book = existing[0];
    const newTotal = parseInt(total_copies) || book.total_copies;
    const diff = newTotal - book.total_copies;
    const newAvailable = Math.max(0, book.available_copies + diff);
    await pool.query(
      `UPDATE books SET title=?, author=?, isbn=?, genre=?, publisher=?, published_year=?, total_copies=?, available_copies=?, cover_url=?, description=? WHERE id=?`,
      [title || book.title, author || book.author, isbn || book.isbn, genre || book.genre, publisher || book.publisher, published_year || book.published_year, newTotal, newAvailable, cover_url || book.cover_url, description || book.description, req.params.id]
    );
    const [rows] = await pool.query('SELECT * FROM books WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const deleteBook = async (req, res) => {
  try {
    const pool = getPool();
    const [result] = await pool.query('DELETE FROM books WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Book not found' });
    res.json({ message: 'Book deleted' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

const getGenres = async (req, res) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query('SELECT DISTINCT genre FROM books WHERE genre IS NOT NULL ORDER BY genre');
    res.json(rows.map(r => r.genre));
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

module.exports = { getBooks, getBook, createBook, updateBook, deleteBook, getGenres };
