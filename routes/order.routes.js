const express = require("express");
const Order = require("../models/Order");
const auth = require("../middleware/auth");

const router = express.Router();

// helper: populate customer + agent basic info
const orderPopulate = [
  { path: "customer", select: "name phone" },
  { path: "agent", select: "name phone agentId role" },
];

/* ===========================
   CUSTOMER APIs
=========================== */

// ✅ Create order (customer only)
router.post("/", auth, async (req, res) => {
  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({ message: "Forbidden (customer only)" });
    }

    const { brand, weight, quantity, address } = req.body;

    if (!brand || !weight || !quantity || !address) {
      return res.status(400).json({ message: "All fields required" });
    }

    const order = await Order.create({
      customer: req.user.id,
      brand,
      weight,
      quantity,
      address,
      status: "Active",
    });

    // return populated order (optional, but helpful)
    const populated = await Order.findById(order._id).populate(orderPopulate);

    return res.status(201).json({ ok: true, order: populated || order });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Customer own orders
router.get("/my", auth, async (req, res) => {
  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const orders = await Order.find({ customer: req.user.id })
      .sort({ createdAt: -1 })
      .populate(orderPopulate);

    res.json({ ok: true, orders });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

/* ===========================
   AGENT APIs
=========================== */

// ✅ Available orders (agent only)
router.get("/available", auth, async (req, res) => {
  try {
    if (req.user.role !== "agent") {
      return res.status(403).json({ message: "Forbidden (agent only)" });
    }

    const orders = await Order.find({
      status: "Active",
      agent: null,
    })
      .sort({ createdAt: 1 })
      .populate(orderPopulate);

    res.json({ ok: true, orders });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Agent accept order
router.post("/:id/accept", auth, async (req, res) => {
  try {
    if (req.user.role !== "agent") {
      return res.status(403).json({ message: "Forbidden (agent only)" });
    }

    const order = await Order.findById(req.params.id);

    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.status !== "Active") {
      return res.status(400).json({ message: "Order not available" });
    }

    order.agent = req.user.id;
    order.status = "Assigned";
    await order.save();

    const populated = await Order.findById(order._id).populate(orderPopulate);
    res.json({ ok: true, order: populated || order });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Agent my orders
router.get("/assigned", auth, async (req, res) => {
  try {
    if (req.user.role !== "agent") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const orders = await Order.find({ agent: req.user.id })
      .sort({ createdAt: -1 })
      .populate(orderPopulate);

    res.json({ ok: true, orders });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Agent complete order
router.post("/:id/complete", auth, async (req, res) => {
  try {
    if (req.user.role !== "agent") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const order = await Order.findById(req.params.id);

    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.agent?.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not your order" });
    }

    order.status = "Delivered";
    await order.save();

    const populated = await Order.findById(order._id).populate(orderPopulate);
    res.json({ ok: true, order: populated || order });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Admin: get all orders
router.get("/", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden (admin only)" });
    }

    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate(orderPopulate);

    return res.json({ ok: true, orders });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: "Server error" });
  }
});


module.exports = router;
