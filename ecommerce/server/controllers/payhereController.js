import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import User from '../models/User.js';
import { verifyNotifyHash } from '../utils/payhere.js';
import sendEmail from '../utils/sendEmail.js';

const fulfillOrder = async (order) => {
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: -item.quantity, sold: item.quantity },
    });
  }
  if (order.coupon) {
    await Coupon.findByIdAndUpdate(order.coupon, { $inc: { usedCount: 1 } });
  }
  const user = await User.findById(order.user);
  if (user) {
    try {
      await sendEmail({
        to: user.email,
        subject: `Order placed - #${order._id.toString().slice(-8)}`,
        html: `
          <h2>Order Confirmed</h2>
          <p>Hi ${user.name},</p>
          <p>Your payment was successful. Order total: LKR ${order.totalAmount.toFixed(2)}</p>
          <p>Thank you for shopping with us!</p>
        `,
      });
    } catch (err) {
      console.error('Email send failed:', err.message);
    }
  }
};

export const payhereNotify = async (req, res) => {
  try {
    const {
      merchant_id,
      order_id,
      payhere_amount,
      payhere_currency,
      status_code,
      md5sig,
      payment_id,
    } = req.body;

    const isValid = verifyNotifyHash(
      merchant_id,
      order_id,
      payhere_amount,
      payhere_currency,
      status_code,
      md5sig,
      process.env.PAYHERE_MERCHANT_SECRET
    );

    if (!isValid) {
      console.error('PayHere notify: invalid hash');
      return res.status(400).send('Invalid hash');
    }

    const order = await Order.findById(order_id);
    if (!order) {
      return res.status(404).send('Order not found');
    }

    if (Number(status_code) === 2) {
      if (order.paymentStatus !== 'paid') {
        order.paymentStatus = 'paid';
        order.orderStatus = 'confirmed';
        order.paidAt = new Date();
        order.payherePaymentId = payment_id || '';
        await order.save();
        await fulfillOrder(order);
      }
    } else if (Number(status_code) === -1 || Number(status_code) === -2) {
      order.paymentStatus = 'failed';
      await order.save();
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error('PayHere notify error:', error.message);
    res.status(500).send('Error');
  }
};
