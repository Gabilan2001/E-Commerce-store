import { validationResult } from 'express-validator';
import User from '../models/User.js';
import DeliveryPerson from '../models/DeliveryPerson.js';
import cloudinary from '../config/cloudinary.js';

export const getUsers = async (req, res, next) => {
  try {
    const users = await User.find({ role: 'customer' })
      .select('-password')
      .sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const { name, phone, address } = req.body;
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (address) user.address = { ...user.address, ...address };

    if (req.file) {
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'ecommerce/avatars' },
          (error, result) => (error ? reject(error) : resolve(result))
        );
        stream.end(req.file.buffer);
      });
      user.avatar = result.secure_url;
    }

    const updatedUser = await user.save();

    res.json({
      success: true,
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        avatar: updatedUser.avatar,
        phone: updatedUser.phone,
        address: updatedUser.address,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400);
      throw new Error(errors.array()[0].msg);
    }

    const user = await User.findById(req.user._id);
    const { currentPassword, newPassword } = req.body;

    if (!(await user.matchPassword(currentPassword))) {
      res.status(400);
      throw new Error('Current password is incorrect');
    }

    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    await user.deleteOne();
    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};

export const toggleBlockUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    user.isActive = !user.isActive;
    await user.save();
    res.json({
      success: true,
      message: `User ${user.isActive ? 'unblocked' : 'blocked'}`,
      isActive: user.isActive,
    });
  } catch (error) {
    next(error);
  }
};

export const createDeliveryPerson = async (req, res, next) => {
  try {
    const { name, email, password, phone, vehicleType } = req.body;

    const exists = await User.findOne({ email });
    if (exists) {
      res.status(400);
      throw new Error('User with this email already exists');
    }

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: 'delivery',
    });

    const deliveryPerson = await DeliveryPerson.create({
      user: user._id,
      vehicleType: vehicleType || 'bike',
    });

    res.status(201).json({
      success: true,
      deliveryPerson: {
        _id: deliveryPerson._id,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          isActive: user.isActive,
        },
        vehicleType: deliveryPerson.vehicleType,
        totalDeliveries: deliveryPerson.totalDeliveries,
        isAvailable: deliveryPerson.isAvailable,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getDeliveryPersons = async (req, res, next) => {
  try {
    const deliveryPersons = await DeliveryPerson.find()
      .populate('user', 'name email phone isActive avatar')
      .sort({ createdAt: -1 });
    res.json({ success: true, deliveryPersons });
  } catch (error) {
    next(error);
  }
};

export const toggleDeliveryPerson = async (req, res, next) => {
  try {
    const deliveryPerson = await DeliveryPerson.findById(req.params.id).populate('user');
    if (!deliveryPerson) {
      res.status(404);
      throw new Error('Delivery person not found');
    }

    deliveryPerson.isAvailable = !deliveryPerson.isAvailable;
    await deliveryPerson.save();

    res.json({
      success: true,
      isAvailable: deliveryPerson.isAvailable,
    });
  } catch (error) {
    next(error);
  }
};

export const getAnalytics = async (req, res, next) => {
  try {
    const Order = (await import('../models/Order.js')).default;
    const Product = (await import('../models/Product.js')).default;

    const totalUsers = await User.countDocuments({ role: 'customer' });
    const totalOrders = await Order.countDocuments();
    const totalProducts = await Product.countDocuments();

    const revenueData = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const topProducts = await Order.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          name: { $first: '$items.name' },
          totalSold: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        },
      },
      { $sort: { totalSold: -1 } },
      { $limit: 10 },
    ]);

    const statusBreakdown = await Order.aggregate([
      { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
    ]);

    const totalSales = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);

    res.json({
      success: true,
      analytics: {
        totalUsers,
        totalOrders,
        totalProducts,
        totalSales: totalSales[0]?.total || 0,
        revenueByMonth: revenueData,
        topProducts,
        statusBreakdown,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getDashboardStats = async (req, res, next) => {
  try {
    const Order = (await import('../models/Order.js')).default;

    const totalUsers = await User.countDocuments({ role: 'customer' });
    const totalOrders = await Order.countDocuments();

    const salesResult = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);

    const recentOrders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    const monthlyRevenue = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalOrders,
        totalSales: salesResult[0]?.total || 0,
        recentOrders,
        monthlyRevenue,
      },
    });
  } catch (error) {
    next(error);
  }
};
