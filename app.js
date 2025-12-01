import express from "express";
import dotenv from "dotenv";
import booksRoutes from "./routes/booksRoutes.js";
import usersRoutes from "./routes/usersRoutes.js";
import reviewsRoutes from "./routes/reviewsRoutes.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use("/api/books", booksRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/reviews", reviewsRoutes);

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
