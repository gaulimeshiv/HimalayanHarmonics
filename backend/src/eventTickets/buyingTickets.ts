import { Request, Response } from "express";
import Stripe from "stripe";
import jwt from "jsonwebtoken";
import { supabase } from "../db"; // adjust path if needed

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const baseUrl = "http://localhost:3000/events/payment-status";
const backendBaseUrl = `http://localhost:${process.env.PORT || 8000}`;
const ESEWA_STATE_SECRET = process.env.JWT_SECRET || "supersecretkey";

type StripeMetadata = {
  eventId: string;
  userId: string;
  quantity: string;
  eventType: string;
};

const buildPaymentStatusUrl = (params: {
  status: "success" | "cancel" | "error";
  eventId?: string;
  quantity?: number | string;
  total?: number | string; // NEW: total amount
}) => {
  const search = new URLSearchParams({ status: params.status });
  if (params.eventId) search.set("eventId", params.eventId);
  if (params.quantity !== undefined) search.set("quantity", String(params.quantity));
  if (params.total !== undefined) search.set("amount", String(params.total)); // frontend reads "amount"
  return `${baseUrl}?${search.toString()}`;
};

export const createStripeSession = async (req: Request, res: Response) => {
  const { amount, quantity, eventId, userId, eventType } = req.body;

  const totalAmount = amount * quantity; // calculate total

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "npr",
          product_data: { name: "Event Ticket" },
          unit_amount: amount * 100,
        },
        quantity,
      },
    ],

    // ✅ Pass total in URL
    success_url: buildPaymentStatusUrl({ status: "success", eventId, quantity, total: totalAmount }),
    cancel_url: buildPaymentStatusUrl({ status: "cancel", eventId, quantity }),

    metadata: {
      eventId,
      userId,
      quantity: String(quantity),
      eventType,
    },
  });

  res.json({ url: session.url });
};


// 🎯 STRIPE WEBHOOK
export const stripeWebhook = async (req: any, res: Response) => {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

  const sig = req.headers["stripe-signature"];

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error("❌ Webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error`);
  }

  // ✅ HANDLE PAYMENT SUCCESS
  if (event.type === "checkout.session.completed") {
    const session = event.data.object;

    if (!session.metadata) {
      console.error("❌ Missing metadata");
      return res.status(400).send("Missing metadata");
    }

    const metadata = session.metadata as StripeMetadata;

    const {
      eventId,
      userId,
      quantity,
      eventType,
    } = metadata;

    console.log("💰 Payment successful:", session.id);

    // ✅ INSERT INTO DATABASE
    const { error } = await supabase.from("event_tickets").insert({
      user_id: userId,
      event_id: eventId,
      event_type: eventType,
      payment_status: "completed",
      payment_method: "stripe",
      stripe_session_id: session.id,
      quantity: parseInt(quantity),
      price_per_ticket: session.amount_total
        ? session.amount_total / (parseInt(quantity) * 100)
        : 0,
      total_amount: session.amount_total
        ? session.amount_total / 100
        : 0,
    });

    if (error) {
      console.error("❌ DB Insert Error:", error);
    } else {
      console.log("✅ Ticket saved successfully");
    }
  }

  res.json({ received: true });
};



export const initiateEsewaPayment = async (req: Request, res: Response) => {
  try {
    const { amount, quantity, eventId, userId, eventType } = req.body;
    const qty = Number(quantity);
    const unit = Number(amount);
    if (!Number.isFinite(qty) || qty <= 0 || !Number.isFinite(unit) || unit <= 0) {
      return res.status(400).json({ error: "Invalid amount or quantity" });
    }
    const totalAmount = unit * qty;
    // eSewa signature is picky about formatting; keep 2-decimal string values consistent.
    const totalAmountStr = totalAmount.toFixed(2);

    const transactionUUID = `${Date.now()}`; // unique transaction id

    // Stateless "state" token so we don't need a pending table and don't expose details in the URL.
    const state = jwt.sign(
      {
        userId: String(userId),
        eventId: String(eventId),
        eventType: String(eventType),
        quantity: qty,
        amount: totalAmount,
      },
      ESEWA_STATE_SECRET,
      { expiresIn: "30m" }
    );

    const successUrl = new URL(`${backendBaseUrl}/payments/esewa/success`);
    successUrl.searchParams.set("state", state);
    const failureUrl = new URL(`${backendBaseUrl}/payments/esewa/failure`);
    failureUrl.searchParams.set("state", state);

    const esewaConfig = {
      amount: totalAmountStr,
      tax_amount: 0,
      total_amount: totalAmountStr,
      transaction_uuid: transactionUUID,
      product_code: "EPAYTEST",
      product_service_charge: 0,
      product_delivery_charge: 0,
      // eSewa should return to backend so we can insert into DB, then redirect to frontend.
      success_url: successUrl.toString(),
      // eSewa uses `failure_url` for both failures and user-cancel.
      failure_url: failureUrl.toString(),
      signed_field_names: "total_amount,transaction_uuid,product_code",
    };

    const crypto = require("crypto");
    const secretKey = "8gBm/:&EnhH.1/q"; // test key
    const dataToSign = `total_amount=${esewaConfig.total_amount},transaction_uuid=${esewaConfig.transaction_uuid},product_code=${esewaConfig.product_code}`;
    const signature = crypto.createHmac("sha256", secretKey).update(dataToSign).digest("base64");

    const formData = { ...esewaConfig, signature };

    res.json({
      url: "https://rc-epay.esewa.com.np/api/epay/main/v2/form",
      formData,
    });

  } catch (err) {
    console.error("❌ eSewa error:", err);
    res.status(500).json({ error: "eSewa failed" });
  }
};

const getEsewaTransactionUuidFromQuery = (req: Request) => {
  const data = req.query.data;
  if (typeof data === "string" && data.length > 0) {
    try {
      const decoded = Buffer.from(data, "base64").toString("utf8");
      const json = JSON.parse(decoded) as { transaction_uuid?: string };
      if (json?.transaction_uuid) return String(json.transaction_uuid);
    } catch {
      // ignore
    }
  }
  const direct = req.query.transaction_uuid;
  if (typeof direct === "string" && direct.length > 0) return direct;
  const pid = req.query.pid;
  if (typeof pid === "string" && pid.length > 0) return pid;
  return null;
};

export const esewaSuccess = async (req: Request, res: Response) => {
  const state = typeof req.query.state === "string" ? req.query.state : null;
  if (!state) return res.redirect(buildPaymentStatusUrl({ status: "error" }));

  let payload: any;
  try {
    payload = jwt.verify(state, ESEWA_STATE_SECRET);
  } catch {
    return res.redirect(buildPaymentStatusUrl({ status: "error" }));
  }

  const userId = String(payload.userId);
  const eventId = String(payload.eventId);
  const eventType = String(payload.eventType);
  const quantity = Number(payload.quantity);
  const totalAmount = Number(payload.amount); // total from JWT

  if (!userId || !eventId || !eventType || !quantity || !totalAmount) {
    return res.redirect(buildPaymentStatusUrl({ status: "error", eventId }));
  }

  // Insert ticket
  await supabase.from("event_tickets").insert({
    user_id: userId,
    event_id: eventId,
    event_type: eventType,
    payment_status: "completed",
    payment_method: "esewa",
    quantity,
    price_per_ticket: totalAmount / quantity,
    total_amount: totalAmount,
  });

  // ✅ Redirect with total amount
  res.redirect(buildPaymentStatusUrl({ status: "success", eventId, quantity, total: totalAmount }));
};

export const esewaFailure = async (req: Request, res: Response) => {
  try {
    const state = typeof req.query.state === "string" ? req.query.state : null;
    if (!state) return res.redirect(buildPaymentStatusUrl({ status: "cancel" }));

    let payload: any;
    try {
      payload = jwt.verify(state, ESEWA_STATE_SECRET);
    } catch {
      return res.redirect(buildPaymentStatusUrl({ status: "cancel" }));
    }

    const eventId = String(payload?.eventId || "");
    const quantity = Number(payload?.quantity || 0) || undefined;
    return res.redirect(buildPaymentStatusUrl({ status: "cancel", eventId, quantity }));
  } catch (err) {
    console.error("❌ eSewa failure error:", err);
    res.redirect(buildPaymentStatusUrl({ status: "cancel" }));
  }
};
