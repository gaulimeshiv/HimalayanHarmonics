import { Router } from "express";
import { 
  artistSignup, 
  artistLogin
} from "../controllers/artistController"

const router = Router();

// Artist routes
router.post("/artist/signup", artistSignup);
router.post("/artist/login", artistLogin);

export default router;
