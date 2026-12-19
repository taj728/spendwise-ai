import { Router } from "express";
import {
  Login,
  Logout,
  Register,
  getMe,
} from "../controllers/authController.js";
import verifyToken from "../middleware/authMiddleware.js";

const authRouter = Router();
// For login
authRouter.post("/login", Login);

// For logout
authRouter.post("/logout", Logout);

// For registering user in the database
authRouter.post("/register", Register);

// For getting required data of logged in user
authRouter.get("/getme", verifyToken, getMe);

export default authRouter;
