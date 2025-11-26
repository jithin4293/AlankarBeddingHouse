// backend/routes/paymentRoutes.js

import dotenv from "dotenv";
dotenv.config(); // MUST be first or env vars won't load

import express from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import Order from "../models/Order.js";

const router = express.Router();

// Debug logs
console.log("RAZORPAY_KEY_ID:", process.env.RAZORPAY_KEY_ID);
console.log("RAZORPAY_KEY_SECRET:", process.env.RAZORPAY_KEY_SECRET);

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

/* ------------------------------------------------------------------
   CREATE ORDER
-------------------------------------------------------------------*/
router.post("/create-order", async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount) {
      return res.status(400).json({ success: false, message: "Amount required" });
    }

    const options = {
      amount: amount * 100, // convert rupees → paise
      currency: "INR",
      receipt: "rcpt_" + Date.now(),
    };

    console.log("Creating Razorpay Order With:", options);

    const order = await razorpay.orders.create(options);

    console.log("Order Created:", order);

    return res.json({
      success: true,
      order,
    });
  } catch (err) {
    console.error("Razorpay Error:", err);

    return res.status(500).json({
      success: false,
      message: "Failed to create order",
      error: err.error?.description || err.message,
    });
  }
});

/* ------------------------------------------------------------------
   VERIFY SIGNATURE FROM RAZORPAY
-------------------------------------------------------------------*/
router.post("/verify", async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const sign = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest("hex");

    if (expectedSignature === razorpay_signature) {
      return res.json({ success: true });
    }

    return res.json({ success: false });
  } catch (err) {
    console.error("Verify Error:", err);
    return res.status(500).json({ success: false });
  }
});

/* ------------------------------------------------------------------
   SAVE ORDER (COD + Online Payment)
-------------------------------------------------------------------*/
router.post("/save-order", async (req, res) => {
  try {
    const { items, customer, status, payment_id, order_id } = req.body;

    const newOrder = new Order({
      items,
      customer,
      status,
      payment_id,
      order_id,
    });

    await newOrder.save();

    res.json({ success: true, order: newOrder });
  } catch (err) {
    console.error("Save Order Error:", err);
    res.status(500).json({ success: false });
  }
});

export default router;
