import express from "express";
import { auth } from "./auth.js";
import * as Reviews from "../data/reviews.js";
import * as Books from "../data/books.js";
import * as Users from "../data/users.js";

const router = express.Router();

router.get("/book/:id", (req, res) => {
  const bookId = +req.params.id;
  const book = Books.getBookById(bookId);

  if (!book) return res.status(404).json({ message: "Book not found" });

  const reviews = Reviews.getReviewsForBook(bookId);
  res.json(reviews);
});

router.post("/book/:id", auth, (req, res) => {
  const bookId = +req.params.id;
  const { rating, comment } = req.body;

  if (!rating) return res.status(400).json({ message: "Rating required" });

  const book = Books.getBookById(bookId);
  if (!book) return res.status(404).json({ message: "Book not found" });

  const saved = Reviews.addReview(bookId, req.userId, rating, comment);
  const review = Reviews.getReviewById(saved.lastInsertRowid);

  res.json(review);
});

router.delete("/:id", auth, (req, res) => {
  const id = +req.params.id;
  const review = Reviews.getReviewById(id);

  if (!review) return res.status(404).json({ message: "Review not found" });
  if (review.user_id !== req.userId)
    return res.status(403).json({ message: "Not allowed" });

  Reviews.deleteReview(id);
  res.json({ message: "Review deleted successfully" });
});

export default router;
