import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";

const JWT_SECRET = process.env.JWT_SECRET;
// if forgot to metion the secret key
if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined");
}

const verifyToken = (req: Request, res: Response, next: NextFunction) => {
  try {
    // Extract token from cookies
    const token = req.cookies?.token;
    // if not found
    if (!token) {
      return res.status(401).json({
        message: "Token Not Found",
      });
    }

    const payload = jwt.verify(token, JWT_SECRET);
    // Additional Layer to prevent if it returns string "some-token-data"
    // Ensure the token contains a valid userId
    // First confirm payload is an object, then access its userId.
    if (typeof payload === "string" || typeof payload.userId !== "string") {
      return res.status(401).json({
        message: "Invalid Token",
      });
    }
    req.user = {
      userId: payload.userId,
    };

    return next();
  } catch (err) {
    // We need to use this first because this extends JsonWebTokenError
    // If token is expired we use this
    if (err instanceof jwt.TokenExpiredError) {
      return res.status(401).json({
        message: "Token Expired",
      });
    }
    // Handle invalid or expired JWTs
    if (err instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        message: "Invalid Token",
      });
    }

    console.error("verifyToken error:", err);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export default verifyToken;
