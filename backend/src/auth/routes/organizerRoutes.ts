import { Router } from "express";
import {
  organizerSignup,
  organizerLogin,
} from "../controllers/organizerController";


const router = Router();

// Signup & Login
router.post("/organizer/signup", organizerSignup);
router.post("/organizer/login", organizerLogin);


export default router;