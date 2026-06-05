import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

export const createReview = async (req, res, next) => {
  try {
    const { product, rating, comment } = req.body;

    const hasPurchased = await Order.findOne({
      user: req.user._id,
      'items.product': product,
      orderStatus: 'delivered',
    });

    if (!hasPurchased) {
      res.status(400);
      throw new Error('You can only review products you have purchased and received');
    }

    const existingReview = await Review.findOne({ user: req.user._id, product });
    if (existingReview) {
      res.status(400);
      throw new Error('You have already reviewed this product');
    }

    const review = await Review.create({
      user: req.user._id,
      product,
      rating,
      comment,
    });

    const reviews = await Review.find({ product });
    const avgRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;

    await Product.findByIdAndUpdate(product, {
      ratings: Math.round(avgRating * 10) / 10,
      numReviews: reviews.length,
    });

    const populatedReview = await Review.findById(review._id).populate('user', 'name avatar');

    res.status(201).json({ success: true, review: populatedReview });
  } catch (error) {
    next(error);
  }
};

export const getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: req.params.productId })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (error) {
    next(error);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      res.status(404);
      throw new Error('Review not found');
    }

    const productId = review.product;
    await review.deleteOne();

    const reviews = await Review.find({ product: productId });
    const avgRating = reviews.length
      ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
      : 0;

    await Product.findByIdAndUpdate(productId, {
      ratings: Math.round(avgRating * 10) / 10,
      numReviews: reviews.length,
    });

    res.json({ success: true, message: 'Review deleted' });
  } catch (error) {
    next(error);
  }
};
