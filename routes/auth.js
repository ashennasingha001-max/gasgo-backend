const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

// ✅ POST /api/auth/register
// body: { role, name, phone, password, agentId? }
router.post("/register", async (req, res) => {
  try {
    const { role, name, phone, password, agentId } = req.body;

    if (!role || !name || !phone || !password) {
      return res.status(400).json({ message: "role, name, phone, password are required" });
    }

    if (!["customer", "agent", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    // phone uniqueness check (simple)
    const existingPhone = await User.findOne({ phone });
    if (existingPhone) return res.status(409).json({ message: "Phone already exists" });

    // agentId required for agent/admin (optional rule - you can enforce)
    if ((role === "agent" || role === "admin") && !agentId) {
      return res.status(400).json({ message: "agentId is required for agent/admin" });
    }

    if (agentId) {
      const existingAgentId = await User.findOne({ agentId });
      if (existingAgentId) return res.status(409).json({ message: "agentId already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      role,
      name,
      phone,
      passwordHash,
      agentId: agentId || undefined,
    });

    const token = signToken(user);

    return res.status(201).json({
      token,
      user: {
        id: user._id,
        role: user.role,
        name: user.name,
        phone: user.phone,
        agentId: user.agentId || null,
      },
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: "Server error" });
  }
});

// ✅ POST /api/auth/login
// body: { role, phone?, agentId?, password }
router.post("/login", async (req, res) => {
  try {
    const { role, phone, agentId, password } = req.body;

    if (!role || !password) {
      return res.status(400).json({ message: "role and password are required" });
    }

    if (!["customer", "agent", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    let user = null;

    // Customer login by phone
    if (role === "customer") {
      if (!phone) return res.status(400).json({ message: "phone is required for customer login" });
      user = await User.findOne({ role: "customer", phone });
    } else {
      // Agent/Admin login by agentId
      if (!agentId) return res.status(400).json({ message: "agentId is required for agent/admin login" });
      user = await User.findOne({ role, agentId });
    }

    if (!user) return res.status(401).json({ message: "Invalid credentials" });

   const ok = password === user.passwordHash;
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });


    const token = signToken(user);

    return res.json({
      token,
      user: {
        id: user._id,
        role: user.role,
        name: user.name,
        phone: user.phone,
        agentId: user.agentId || null,
      },
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: "Server error" });
  }
});

// ✅ GET /api/auth/me
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-passwordHash");
    if (!user) return res.status(404).json({ message: "User not found" });

    return res.json({
      user: {
        id: user._id,
        role: user.role,
        name: user.name,
        phone: user.phone,
        agentId: user.agentId || null,
      },
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: "Server error" });
  }
});


module.exports = router;
