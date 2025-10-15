import express from "express";
import { deleteUser, isVerifiedUser, loginUser, registerUser, updateUser } from "../controller/Auth.Controller.js";
import isAuthenticate from "../middleware/isAuthenticate.js";
const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/verify", isVerifiedUser);
router.put("/updateUser", isAuthenticate, updateUser);
router.delete("/deleteUser", isAuthenticate, deleteUser);
export default router;