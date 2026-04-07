const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },

    brand: { type: String, required: true },
    weight: { type: String, required: true },
    quantity: { type: Number, required: true },
    address: { type: String, required: true },

    status: { type: String, enum: ["Active", "Assigned", "Delivered"], default: "Active" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
