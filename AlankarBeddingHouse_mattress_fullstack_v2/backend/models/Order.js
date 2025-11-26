import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    items: { type: Array, required: true },
    customer: {
      name: String,
      phone: String,
      address: String,
      city: String,
      pincode: String,
    },
    status: { type: String, default: "PENDING" },
    payment_id: String,
    order_id: String,
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);
