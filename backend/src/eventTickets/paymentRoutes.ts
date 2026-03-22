import express from "express";
import {
  createStripeSession,
  initiateEsewaPayment,
  stripeWebhook,
  esewaSuccess,
  esewaFailure
} from "./buyingTickets";

const router = express.Router();

// ✅ Stripe checkout
router.post("/stripe", createStripeSession);

// ✅ eSewa (placeholder)
router.post("/esewa", initiateEsewaPayment);
router.get("/esewa/success", esewaSuccess);
router.get("/esewa/failure", esewaFailure);
// 🔥 Stripe webhook (VERY IMPORTANT: raw body)
router.post("/webhook", stripeWebhook);

export default router;
