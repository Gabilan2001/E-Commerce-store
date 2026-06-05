import Order from '../models/Order.js';
import DeliveryPerson from '../models/DeliveryPerson.js';

const activeDeliveryFilter = (userId) => ({
  deliveryPerson: userId,
  orderStatus: { $nin: ['delivered', 'cancelled'] },
});

export const getMyDeliveries = async (req, res, next) => {
  try {
    const orders = await Order.find(activeDeliveryFilter(req.user._id))
      .populate('user', 'name phone')
      .sort({ createdAt: -1 });

    res.json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};

export const markDelivered = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.orderId);

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (order.deliveryPerson?.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to update this order');
    }

    order.orderStatus = 'delivered';
    order.deliveredAt = new Date();
    if (order.paymentMethod === 'cod') {
      order.paymentStatus = 'paid';
      order.paidAt = new Date();
    }
    await order.save();

    await DeliveryPerson.findOneAndUpdate(
      { user: req.user._id },
      { $inc: { totalDeliveries: 1 } }
    );

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

export const getDeliveryHistory = async (req, res, next) => {
  try {
    const orders = await Order.find({
      deliveryPerson: req.user._id,
      orderStatus: 'delivered',
    })
      .populate('user', 'name phone')
      .sort({ deliveredAt: -1 });

    res.json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};

export const getDeliveryDashboard = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayDeliveries = await Order.countDocuments({
      deliveryPerson: req.user._id,
      orderStatus: 'delivered',
      deliveredAt: { $gte: today },
    });

    const pendingDeliveries = await Order.countDocuments(activeDeliveryFilter(req.user._id));

    const deliveryPerson = await DeliveryPerson.findOne({ user: req.user._id });

    const recentOrders = await Order.find(activeDeliveryFilter(req.user._id))
      .populate('user', 'name phone')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      stats: {
        todayDeliveries,
        pendingDeliveries,
        totalDeliveries: deliveryPerson?.totalDeliveries || 0,
        recentOrders,
      },
    });
  } catch (error) {
    next(error);
  }
};
