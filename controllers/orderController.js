// FILE: ecommerce-backend/controllers/orderController.js
const mongoose = require("mongoose"); // <-- NEW: Added for ID validation
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Coupon = require("../models/Coupon");
const Product = require("../models/Product");
const Notification = require("../models/Notification");
const User = require("../models/User");
const { sendAdminOrderNotification, sendOrderConfirmationEmail } = require("../utils/emailService");

const createOrder = async (req, res) => {
  try {
    const { shippingAddress, couponCode } = req.body;

    const cartItems = await Cart.find({ user: req.user._id }).populate("product");
    const validCartItems = cartItems.filter((item) => item.product !== null);

    if (validCartItems.length === 0) return res.status(400).json({ message: "Cart is empty" });

    // 1. Check and Deduct Stock Atomically
    for (const item of validCartItems) {
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: item.product._id, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (!updatedProduct) {
        return res.status(400).json({ message: `"${item.product.name}" is out of stock or doesn't have enough quantity.` });
      }
    }

    const originalTotal = validCartItems.reduce((total, item) => total + item.product.price * item.quantity, 0);
    let totalPrice = originalTotal;
    let appliedCoupon = null;

    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase().trim() });
      const isUsable = coupon && coupon.isActive && new Date(coupon.expiryDate) >= new Date() && (coupon.usageLimit === null || coupon.usedCount < coupon.usageLimit);

      if (isUsable) {
        totalPrice = Math.round(originalTotal - (originalTotal * coupon.discountPercent) / 100);
        appliedCoupon = coupon;
      }
    }

    const items = validCartItems.map((item) => ({
      product: item.product._id,
      quantity: item.quantity,
    }));

    const order = await Order.create({
      user: req.user._id,
      items,
      totalPrice,
      shippingAddress,
      status: "Pending",
      couponCode: appliedCoupon ? appliedCoupon.code : undefined,
    });

    if (appliedCoupon) {
      appliedCoupon.usedCount += 1;
      await appliedCoupon.save();
    }

    await Cart.deleteMany({ user: req.user._id });

    // Async Notifications
    try {
      const emailOrderPayload = {
        _id: order._id,
        totalAmount: totalPrice,
        customerName: req.user.name,
        customerEmail: req.user.email,
        items: validCartItems.map((item) => ({ name: item.product.name, size: item.size, quantity: item.quantity, price: item.product.price })),
      };

      if (req.user.emailNotifications !== false) {
        sendOrderConfirmationEmail(emailOrderPayload).catch((err) => console.log("CUSTOMER EMAIL ERROR:", err));
      }

      const anyAdminWantsEmail = await User.exists({ role: "admin", emailNotifications: { $ne: false } });
      if (anyAdminWantsEmail) {
        sendAdminOrderNotification(emailOrderPayload).catch((err) => console.log("ADMIN EMAIL ERROR:", err));
      }

      await Notification.create({
        type: "new-order",
        order: order._id,
        message: `New order #${order._id.toString().slice(-6)} from ${req.user.name} — ₹${totalPrice}`,
      });
    } catch (notifyError) {
      console.log("NOTIFICATION ERROR:", notifyError);
    }

    res.status(201).json({ message: "Order Created Successfully", order });
  } catch (error) {
    console.log("CREATE ORDER ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).populate("items.product");
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getOrderById = async (req, res) => {
  try {
    // 1. FIX: Validate ID to prevent 500 CastError
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: "Order not found (Invalid ID format)" });
    }

    const order = await Order.findById(req.params.id).populate("user", "name email").populate("items.product");
    if (!order) return res.status(404).json({ message: "Order not found" });

    const isOwner = order.user && order.user._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) return res.status(403).json({ message: "Not authorized to view this order" });

    res.status(200).json(order);
  } catch (error) {
    console.log("GET ORDER BY ID ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate("user", "name email").populate("items.product");
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate("items.product");
    if (!order) return res.status(404).json({ message: "Order not found" });

    const wasAlreadyCancelled = order.status === "Cancelled";
    const isBeingCancelled = req.body.status === "Cancelled";

    order.status = req.body.status;
    await order.save();

    if (isBeingCancelled && !wasAlreadyCancelled) {
      for (const item of order.items) {
        if (item.product) {
          await Product.findByIdAndUpdate(item.product._id, { $inc: { stock: item.quantity } });
        }
      }
    }

    res.status(200).json({ message: "Order status updated", order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createOrder, getMyOrders, getOrderById, getAllOrders, updateOrderStatus };