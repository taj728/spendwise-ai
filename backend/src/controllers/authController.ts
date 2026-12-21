import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import User from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined");
}

const emailRegex: RegExp = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Login = async (req: Request, res: Response) => {
  try {
    if (!req.body) {
      return res.status(400).json({
        message: "Request body is required",
      });
    }
    const { email, password } = req.body;

    // Data type validation
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({
        message: "Email and password must be valid strings",
      });
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Email validation
    if (!normalizedEmail || !emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Please provide a valid email address",
      });
    }

    // Password validation
    if (!password.trim()) {
      return res.status(400).json({
        message: "Password is required",
      });
    }
    if (Buffer.byteLength(password, "utf8") > 72) {
      return res.status(400).json({
        message: "Password cannot exceed 72 bytes",
      });
    }

    // Find user
    const response = await User.findOne({
      email: normalizedEmail,
    });

    if (!response) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Compare password
    const isPasswordValid = await bcrypt.compare(password, response.password);

    // Use the same error message whether the email or password is incorrect , So the attacker cannot find out whether an email is registered or not.
    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Generate JWT
    const payload = {
      userId: String(response._id),
    };

    const token = jwt.sign(payload, JWT_SECRET, {
      expiresIn: "7d",
    });

    // Set cookie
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
    console.error("Login Error:", err);

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

const Register = async (req: Request, res: Response) => {
  try {
    // Check request body (if not it wrongly throw the error message as internal server Error for user mistake)
    if (!req.body) {
      return res.status(400).json({
        message: "Request body is required",
      });
    }

    const { name, email, password } = req.body;

    // Validating inputs
    // Data type validation
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        message: "Name, email, and password must be valid strings",
      });
    }

    // Name validation
    if (!name.trim()) {
      return res.status(400).json({
        message: "Name is required",
      });
    }
    // Not allowing Longer names
    if (name.trim().length > 100) {
      return res.status(400).json({
        message: "Name cannot exceed 100 characters",
      });
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    if (normalizedEmail.length > 254) {
      return res.status(400).json({
        message: "Email cannot exceed 254 characters",
      });
    }

    // Email validation
    if (!normalizedEmail || !emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Please provide a valid email address",
      });
    }

    // Password validation
    if (!password.trim()) {
      return res.status(400).json({
        message: "Password is required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
      });
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
      return res.status(400).json({
        message: "Password cannot exceed 72 bytes",
      });
    }

    // Check whether user already exists
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.insertOne({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    // Generate JWT
    const payload = {
      userId: String(user._id),
    };

    const token = jwt.sign(payload, JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token, {
      httpOnly: true, //it blocks frontend js to access the cookie
      secure: process.env.NODE_ENV === "production", //Only send the cookie over https if its true

      // "none" = lets cookies travel between different website URLs when live
      // "lax"  = lets cookies work on localhost without HTTPS while coding
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000, // Cookie expires in 7 days (days * hours * minutes * seconds * milliseconds)
    });

    return res.status(201).json({
      message: "Registration successful",
    });
  } catch (err) {
    if (err instanceof Error && "code" in err && err.code === 11000) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }
    console.error("Register Error:", err);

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
    // we select all of them except password using .select("-password")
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
