import express from 'express'; 
import * as Books from "../data/books.js";
import * as Reviews from "../data/reviews.js";
import * as Users from "../data/users.js";
import { auth } from "./auth.js"; 

const router = express.Router();

router.get("/", (req, res) => {
  const books = Books.getBooks();
  res.json(books);
});

router.post("/", auth, (req, res) => {
  const { title, author, description } = req.body;

  if (!title || !author) {
    return res.status(400).json({ message: "Missing required data" });
  }

  const saved = Books.createBook(title, author, description, req.userId);
  const book = Books.getBookById(saved.lastInsertRowid);

  res.json(book);
});

router.get("/:id", (req, res) => {
  const id = +req.params.id;

  const book = Books.getBookById(id);
  if (!book) return res.status(404).json({ message: "Book not found" });

  const author = Users.getUserById(book.added_by) || {};
  const reviews = Reviews.getReviewsForBook(id);

  res.json({
    ...book,
    added_by_username: author.username,
    reviews,
  });
});

router.post("/:id/reviews", auth, (req, res) => {
  const bookId = +req.params.id;
  const { rating, comment } = req.body;

  if (!rating) {
    return res.status(400).json({ message: "Rating required" });
  }

  const book = Books.getBookById(bookId);
  if (!book) return res.status(404).json({ message: "Book not found" });

  const saved = Reviews.addReview(bookId, req.userId, rating, comment);
  const review = Reviews.getReviewById(saved.lastInsertRowid);

  res.json(review);
});

export default router;
