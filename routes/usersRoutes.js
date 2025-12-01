import express from "express";
import * as Users from "../data/users.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { auth } from "./auth.js"; // Itt importáljuk az auth middleware-t
import dotenv from "dotenv";
dotenv.config();

const router = express.Router();




router.get("/", auth, (req, res) => {
  const users = Users.getUsers();
  res.json(users);
});

router.get("/me", auth, (req, res) => {
  const user = Users.getUserById(+req.userId);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  res.json(user);
});

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: "Missing required data" });
  }

  const existingUser = Users.getUserByEmail(email);
  if (existingUser) {
    return res.status(409).json({ message: "User already exists" });
  }

  const salt = bcrypt.genSaltSync();
  const hashedPassword = bcrypt.hashSync(password, salt);

  const saved = Users.saveUser(name, email, hashedPassword);
  const user = Users.getUserById(saved.lastInsertRowid);
  res.json(user);
});

router.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(401).json({ message: "Invalid credentials." });
  }

  const user = Users.getUserByEmail(email);
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials." });
  }

  if (!bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ message: "Invalid credentials." });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "30m" }
  );

  res.json({ token });
});

router.put("/:id", auth, (req, res) => {
  const id = +req.params.id;
  let user = Users.getUserById(id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: "Missing required data" });
  }

  const salt = bcrypt.genSaltSync();
  const hashedPassword = bcrypt.hashSync(password, salt);
  Users.updateUser(id, name, email, hashedPassword);

  user = Users.getUserById(id);
  res.json(user);
});

router.patch("/:id", auth, (req, res) => {
  const id = +req.params.id;
  let user = Users.getUserById(id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const { name, email, password } = req.body;
  let hashedPassword;
  if (password) {
    const salt = bcrypt.genSaltSync();
    hashedPassword = bcrypt.hashSync(password, salt);
  }

  Users.updateUser(
    id,
    name || user.name,
    email || user.email,
    hashedPassword || user.password_hash
  );

  user = Users.getUserById(id);
  res.json(user);
});

router.delete("/:id", auth, (req, res) => {
  const id = +req.params.id;
  const user = Users.getUserById(id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  Users.deleteUser(id);

  delete req.userId;
  delete req.headers.authorization;

  res.json({ message: "User deleted successfully" });
});

export default router;
