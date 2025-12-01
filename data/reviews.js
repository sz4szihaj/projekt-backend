import db from "./db.js";

db.prepare(`
    CREATE TABLE IF NOT EXISTS reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        book_id INTEGER,
        user_id INTEGER,
        rating INTEGER,
        comment TEXT,
        FOREIGN KEY (book_id) REFERENCES books(id),
        FOREIGN KEY (user_id) REFERENCES users(id)
    )
`).run();

export const getReviewsForBook = (bookId) =>
  db.prepare("SELECT * FROM reviews WHERE book_id = ?").all(bookId);

export const getReviewById = (id) =>
  db.prepare("SELECT * FROM reviews WHERE id = ?").get(id);  

export const addReview = (bookId, userId, rating, comment) =>
  db.prepare(
    "INSERT INTO reviews (book_id, user_id, rating, comment) VALUES (?, ?, ?, ?)"
  ).run(bookId, userId, rating, comment);

export const deleteReview = (id) =>
  db.prepare("DELETE FROM reviews WHERE id = ?").run(id);
