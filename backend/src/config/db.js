const mysql = require('mysql2/promise');
require('dotenv').config();

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = parseInt(process.env.DB_PORT) || 3306;
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'library_db';

// Pool WITHOUT a database — used only for initDB to CREATE the database
const rootPool = mysql.createPool({
  host: DB_HOST,
  port: DB_PORT,
  user: DB_USER,
  password: DB_PASSWORD,
  waitForConnections: true,
  connectionLimit: 2,
});

// This will be populated after initDB runs
let pool;

const getPool = () => {
  if (!pool) throw new Error('DB not initialized yet. Call initDB() first.');
  return pool;
};

const initDB = async () => {
  const conn = await rootPool.getConnection();
  try {
    // 1. Create DB if it doesn't exist
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
    console.log(`✅ Database "${DB_NAME}" ready`);
  } finally {
    conn.release();
  }

  // 2. Close the rootPool, it's no longer needed
  await rootPool.end();

  // 3. Create the real pool WITH the database
  pool = mysql.createPool({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  const conn2 = await pool.getConnection();
  try {
    // 4. Create tables
    await conn2.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('admin', 'member') DEFAULT 'member',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await conn2.query(`
      CREATE TABLE IF NOT EXISTS books (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        author VARCHAR(150) NOT NULL,
        isbn VARCHAR(20) UNIQUE,
        genre VARCHAR(80),
        publisher VARCHAR(150),
        published_year INT,
        total_copies INT DEFAULT 1,
        available_copies INT DEFAULT 1,
        cover_url VARCHAR(500),
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    await conn2.query(`
      CREATE TABLE IF NOT EXISTS borrows (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        book_id INT NOT NULL,
        borrowed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        due_date DATE NOT NULL,
        returned_at TIMESTAMP NULL,
        status ENUM('borrowed', 'returned', 'overdue') DEFAULT 'borrowed',
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
      )
    `);

    // 5. Seed admin user
    const bcrypt = require('bcryptjs');
    const [existing] = await conn2.query(`SELECT id FROM users WHERE email = 'admin@library.com'`);
    if (existing.length === 0) {
      const hash = await bcrypt.hash('Admin@123', 10);
      await conn2.query(
        `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
        ['Admin', 'admin@library.com', hash, 'admin']
      );
      console.log('✅ Admin user seeded');
    }

    // 6. Seed sample books
    const [[{ count }]] = await conn2.query(`SELECT COUNT(*) as count FROM books`);
    if (count === 0) {
      const sampleBooks = [
        ['The Great Gatsby', 'F. Scott Fitzgerald', '9780743273565', 'Fiction', 'Scribner', 1925, 5, 5, 'https://covers.openlibrary.org/b/isbn/9780743273565-L.jpg', 'A novel set in the Jazz Age.'],
        ['To Kill a Mockingbird', 'Harper Lee', '9780061935466', 'Fiction', 'HarperCollins', 1960, 4, 4, 'https://covers.openlibrary.org/b/isbn/9780061935466-L.jpg', 'A story of racial injustice and childhood.'],
        ['1984', 'George Orwell', '9780451524935', 'Dystopian', 'Signet Classic', 1949, 6, 6, 'https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg', 'A dystopian social science fiction novel.'],
        ['The Hobbit', 'J.R.R. Tolkien', '9780547928227', 'Fantasy', 'Houghton Mifflin', 1937, 3, 3, 'https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg', 'A fantasy novel and prelude to Lord of the Rings.'],
        ['Clean Code', 'Robert C. Martin', '9780132350884', 'Technology', 'Prentice Hall', 2008, 2, 2, 'https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg', 'A handbook of agile software craftsmanship.'],
        ['Sapiens', 'Yuval Noah Harari', '9780062316097', 'Non-Fiction', 'Harper', 2011, 4, 4, 'https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg', 'A brief history of humankind.'],
      ];
      for (const book of sampleBooks) {
        await conn2.query(
          `INSERT INTO books (title, author, isbn, genre, publisher, published_year, total_copies, available_copies, cover_url, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          book
        );
      }
      console.log('✅ Sample books seeded');
    }

    console.log('✅ Database initialized successfully');
  } finally {
    conn2.release();
  }
};

module.exports = { getPool, initDB };
