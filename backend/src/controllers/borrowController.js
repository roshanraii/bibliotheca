const { getPool } = require('../config/db');

const borrowBook = async (req, res) => {
  const bookId = parseInt(req.params.id);
  const userId = req.user.id;
  const pool = getPool();
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [[book]] = await connection.query('SELECT * FROM books WHERE id = ? FOR UPDATE', [bookId]);
    if (!book) { await connection.rollback(); return res.status(404).json({ message: 'Book not found' }); }
    if (book.available_copies < 1) { await connection.rollback(); return res.status(400).json({ message: 'No copies available' }); }
    const [activeBorrow] = await connection.query(`SELECT id FROM borrows WHERE user_id = ? AND book_id = ? AND status = 'borrowed'`, [userId, bookId]);
    if (activeBorrow.length > 0) { await connection.rollback(); return res.status(409).json({ message: 'You already borrowed this book' }); }
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);
    const [result] = await connection.query(`INSERT INTO borrows (user_id, book_id, due_date) VALUES (?, ?, ?)`, [userId, bookId, dueDate.toISOString().split('T')[0]]);
    await connection.query('UPDATE books SET available_copies = available_copies - 1 WHERE id = ?', [bookId]);
    await connection.commit();
    const [[borrow]] = await connection.query(
      `SELECT b.*, bk.title as book_title, bk.author, u.name as user_name FROM borrows b JOIN books bk ON b.book_id = bk.id JOIN users u ON b.user_id = u.id WHERE b.id = ?`,
      [result.insertId]
    );
    res.status(201).json(borrow);
  } catch (err) {
    await connection.rollback();
    res.status(500).json({ message: 'Server error', error: err.message });
  } finally {
    connection.release();
  }
};

const returnBook = async (req, res) => {
  const pool = getPool();
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [[borrow]] = await connection.query(
      `SELECT * FROM borrows WHERE id = ? AND user_id = ? AND status = 'borrowed'`,
      [req.params.borrowId, req.user.id]
    );
    if (!borrow) { await connection.rollback(); return res.status(404).json({ message: 'Active borrow not found' }); }
    await connection.query(`UPDATE borrows SET returned_at = NOW(), status = 'returned' WHERE id = ?`, [borrow.id]);
    await connection.query('UPDATE books SET available_copies = available_copies + 1 WHERE id = ?', [borrow.book_id]);
    await connection.commit();
    res.json({ message: 'Book returned successfully' });
  } catch (err) {
    await connection.rollback();
    res.status(500).json({ message: 'Server error' });
  } finally {
    connection.release();
  }
};

const getMyBorrows = async (req, res) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT b.*, bk.title as book_title, bk.author, bk.cover_url, bk.genre
       FROM borrows b JOIN books bk ON b.book_id = bk.id
       WHERE b.user_id = ? ORDER BY b.borrowed_at DESC`,
      [req.user.id]
    );
    const now = new Date();
    const updated = rows.map(r => ({ ...r, status: r.status === 'borrowed' && new Date(r.due_date) < now ? 'overdue' : r.status }));
    res.json(updated);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

const getAllBorrows = async (req, res) => {
  try {
    const pool = getPool();
    const { status } = req.query;
    const where = status ? `WHERE b.status = ?` : '';
    const params = status ? [status] : [];
    const [rows] = await pool.query(
      `SELECT b.*, bk.title as book_title, bk.author, u.name as user_name, u.email as user_email
       FROM borrows b JOIN books bk ON b.book_id = bk.id JOIN users u ON b.user_id = u.id
       ${where} ORDER BY b.borrowed_at DESC`,
      params
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

const getDashboardStats = async (req, res) => {
  try {
    const pool = getPool();
    const [[{ totalBooks }]] = await pool.query('SELECT COUNT(*) as totalBooks FROM books');
    const [[{ totalUsers }]] = await pool.query(`SELECT COUNT(*) as totalUsers FROM users WHERE role = 'member'`);
    const [[{ activeBorrows }]] = await pool.query(`SELECT COUNT(*) as activeBorrows FROM borrows WHERE status = 'borrowed'`);
    const [[{ overdue }]] = await pool.query(`SELECT COUNT(*) as overdue FROM borrows WHERE status = 'borrowed' AND due_date < CURDATE()`);
    const [recentBorrows] = await pool.query(
      `SELECT b.*, bk.title as book_title, u.name as user_name FROM borrows b JOIN books bk ON b.book_id = bk.id JOIN users u ON b.user_id = u.id ORDER BY b.borrowed_at DESC LIMIT 5`
    );
    res.json({ totalBooks, totalUsers, activeBorrows, overdue, recentBorrows });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

module.exports = { borrowBook, returnBook, getMyBorrows, getAllBorrows, getDashboardStats };
