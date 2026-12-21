import type { Request, Response, NextFunction } from "express";

const errorMiddleware = (
  err: Error & { status?: number; statusCode?: number }, // Intersection Type
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.error(err);

  const statusCode = err.status ?? err.statusCode ?? 500;

  res.status(statusCode).json({
    message:
      statusCode === 400 ? "Invalid JSON"
      : statusCode === 413 ? "Request body too large"
      : "Internal Server Error",
  });
};

export default errorMiddleware;
