import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import User from '../models/User.js';
import { calculateDiscount } from './couponController.js';
import { buildPayherePaymentData } from '../utils/payhere.js';
import sendEmail from '../utils/sendEmail.js';

const DELIVERY_CHARGE = 250;

const buildOrderItems = async (items) => {
  const orderItems = [];
  let subtotal = 0;

  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product || !product.isActive) {
      throw new Error(`Product ${item.product} not found`);
    }
    if (product.stock < item.quantity) {
      throw new Error(`Insufficient stock for ${product.name}`);
    }

    const price = product.discountPrice > 0 ? product.discountPrice : product.price;
    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images[0] || '',
      price,
      quantity: item.quantity,
      size: item.size || '',
      color: item.color || '',
    });
    subtotal += price * item.quantity;
  }

  return { orderItems, subtotal };
};

const sendOrderEmail = async (order, user, status) => {
  try {
    await sendEmail({
      to: user.email,
      subject: `Order ${status} - #${order._id.toString().slice(-8)}`,
      html: `
        <h2>Order Update</h2>
        <p>Hi ${user.name},</p>
        <p>Your order status has been updated to: <strong>${status}</strong></p>
        <p>Order Total: LKR ${order.totalAmount.toFixed(2)}</p>
        <p>Thank you for shopping with us!</p>
      `,
    });
  } catch (err) {
    console.error('Email send failed:', err.message);
  }
};

const fulfillOrder = async (order) => {
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: -item.quantity, sold: item.quantity },
    });
  }
  if (order.coupon) {
    await Coupon.findByIdAndUpdate(order.coupon, { $inc: { usedCount: 1 } });
  }
};

export const createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod, couponCode } = req.body;

    const { orderItems, subtotal } = await buildOrderItems(items);

    let discountAmount = 0;
    let coupon = null;

    if (couponCode) {
      coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
      if (!coupon) {
        res.status(400);
        throw new Error('Invalid coupon code');
      }
      if (new Date() > coupon.expiryDate) {
        res.status(400);
        throw new Error('Coupon has expired');
      }
      if (coupon.usedCount >= coupon.maxUses) {
        res.status(400);
        throw new Error('Coupon usage limit reached');
      }
      if (subtotal < coupon.minOrderAmount) {
        res.status(400);
        throw new Error(`Minimum order amount is LKR ${coupon.minOrderAmount}`);
      }
      discountAmount = calculateDiscount(coupon, subtotal);
    }

    const deliveryCharge = DELIVERY_CHARGE;
    const totalAmount = subtotal + deliveryCharge - discountAmount;

    if (paymentMethod === 'payhere') {
      if (!process.env.PAYHERE_MERCHANT_ID || !process.env.PAYHERE_MERCHANT_SECRET) {
        res.status(500);
        throw new Error('PayHere is not configured');
      }

      const order = await Order.create({
        user: req.user._id,
        items: orderItems,
        shippingAddress,
        paymentMethod: 'payhere',
        paymentStatus: 'pending',
        orderStatus: 'pending',
        coupon: coupon?._id,
        discountAmount,
        subtotal,
        deliveryCharge,
        totalAmount,
      });

      const user = await User.findById(req.user._id);
      const payhereData = buildPayherePaymentData({ order, user, shippingAddress });

      res.status(201).json({
        success: true,
        order,
        payhere: payhereData,
      });
      return;
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod: 'cod',
      paymentStatus: 'pending',
      orderStatus: 'confirmed',
      coupon: coupon?._id,
      discountAmount,
      subtotal,
      deliveryCharge,
      totalAmount,
    });

    await fulfillOrder(order);

    const user = await User.findById(req.user._id);
    await sendOrderEmail(order, user, 'placed');

    res.status(201).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('deliveryPerson', 'name phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('deliveryPerson', 'name phone')
      .populate('coupon', 'code discountType discountValue');

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (
      req.user.role !== 'admin' &&
      order.user._id.toString() !== req.user._id.toString() &&
      order.deliveryPerson?._id?.toString() !== req.user._id.toString()
    ) {
      res.status(403);
      throw new Error('Not authorized to view this order');
    }

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

export const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order || order.user.toString() !== req.user._id.toString()) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (['shipped', 'delivered'].includes(order.orderStatus)) {
      res.status(400);
      throw new Error('Cannot cancel order at this stage');
    }

    order.orderStatus = 'cancelled';
    await order.save();

    if (order.paymentStatus === 'paid') {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity, sold: -item.quantity },
        });
      }
    }

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.orderStatus = status;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .populate('user', 'name email phone')
      .populate('deliveryPerson', 'name phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      orders,
      pagination: { page: Number(page), limit: Number(limit), total },
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus } = req.body;
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    order.orderStatus = orderStatus;
    if (orderStatus === 'delivered') {
      order.deliveredAt = new Date();
    }
    await order.save();

    await sendOrderEmail(order, order.user, orderStatus);

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

export const assignDelivery = async (req, res, next) => {
  try {
    const { deliveryPersonId } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (!deliveryPersonId) {
      res.status(400);
      throw new Error('Delivery person is required');
    }

    const deliveryUser = await User.findById(deliveryPersonId);
    if (!deliveryUser || deliveryUser.role !== 'delivery') {
      res.status(400);
      throw new Error('Invalid delivery person');
    }

    order.deliveryPerson = deliveryPersonId;
    if (order.orderStatus === 'pending') {
      order.orderStatus = 'confirmed';
    } else if (order.orderStatus === 'processing') {
      order.orderStatus = 'shipped';
    }
    await order.save();

    const populated = await Order.findById(order._id)
      .populate('deliveryPerson', 'name phone');

    res.json({ success: true, order: populated });
  } catch (error) {
    next(error);
  }
};
