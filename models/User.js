const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ["customer", "agent", "admin"], required: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },

    // Only for agents/admin (optional)
    agentId: { type: String, trim: true, unique: true, sparse: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
