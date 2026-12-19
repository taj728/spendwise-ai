import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import User from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined");
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Validate inputs
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !EMAIL_REGEX.test(email) ||
      !password.trim()
    ) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    const response = await User.findOne({ email });

    if (!response) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, response.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const payload = {
      userId: String(response._id),
    };

    const token = jwt.sign(payload, JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Login successful",
    });
  } catch (err) {
    if (err instanceof Error) {
      console.error(err.message);
    }

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

const Register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    // Validate inputs
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !EMAIL_REGEX.test(email) ||
      password.length < 8
    ) {
      return res.status(400).json({
        message: "Invalid registration details",
      });
    }

    // Check whether user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name: name.trim(),
      email,
      password: hashedPassword,
    });

    // Generate JWT
    const payload = {
      userId: user._id.toString(),
    };

    const token = jwt.sign(payload, JWT_SECRET, {
      expiresIn: "7d",
    });

    // Set HTTP-only cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(201).json({
      message: "Registration successful",
    });
  } catch (err) {
    if (err instanceof Error) {
      console.error(err.message);
    }

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

const Logout = (req: Request, res: Response) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });

  return res.status(200).json({
    message: "Logged out successfully",
  });
};

const getMe = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "User authenticated",
      user,
    });
  } catch (err) {
    if (err instanceof Error) {
      console.error(err.message);
    }

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export { Login, Logout, Register, getMe };
