import Coupon from '../models/Coupon.js';

const calculateDiscount = (coupon, subtotal) => {
  if (coupon.discountType === 'percentage') {
    return Math.min((subtotal * coupon.discountValue) / 100, subtotal);
  }
  return Math.min(coupon.discountValue, subtotal);
};

export const validateCoupon = async (req, res, next) => {
  try {
    const { code, subtotal } = req.body;
    const coupon = await Coupon.findOne({ code: code.toUpperCase() });

    if (!coupon || !coupon.isActive) {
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

    const discountAmount = calculateDiscount(coupon, subtotal);

    res.json({
      success: true,
      coupon: {
        _id: coupon._id,
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      },
      discountAmount,
    });
  } catch (error) {
    next(error);
  }
};

export const getCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find()
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });
    res.json({ success: true, coupons });
  } catch (error) {
    next(error);
  }
};

export const createCoupon = async (req, res, next) => {
  try {
    const { code, discountType, discountValue, minOrderAmount, maxUses, expiryDate } = req.body;

    const exists = await Coupon.findOne({ code: code.toUpperCase() });
    if (exists) {
      res.status(400);
      throw new Error('Coupon code already exists');
    }

    const coupon = await Coupon.create({
      code: code.toUpperCase(),
      discountType,
      discountValue,
      minOrderAmount: minOrderAmount || 0,
      maxUses: maxUses || 100,
      expiryDate,
      createdBy: req.user._id,
    });

    res.status(201).json({ success: true, coupon });
  } catch (error) {
    next(error);
  }
};

export const updateCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      res.status(404);
      throw new Error('Coupon not found');
    }

    const fields = [
      'discountType', 'discountValue', 'minOrderAmount',
      'maxUses', 'expiryDate', 'isActive',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        coupon[field] = req.body[field];
      }
    });

    await coupon.save();
    res.json({ success: true, coupon });
  } catch (error) {
    next(error);
  }
};

export const deleteCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      res.status(404);
      throw new Error('Coupon not found');
    }
    await coupon.deleteOne();
    res.json({ success: true, message: 'Coupon deleted' });
  } catch (error) {
    next(error);
  }
};

export { calculateDiscount };
