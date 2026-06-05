import Product from '../models/Product.js';
import cloudinary from '../config/cloudinary.js';

const uploadImages = async (files) => {
  const uploads = files.map(
    (file) =>
      new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'ecommerce/products' },
          (error, result) => (error ? reject(error) : resolve(result.secure_url))
        );
        stream.end(file.buffer);
      })
  );
  return Promise.all(uploads);
};

export const getProducts = async (req, res, next) => {
  try {
    const {
      category,
      subCategory,
      search,
      sort,
      minPrice,
      maxPrice,
      rating,
      page = 1,
      limit = 12,
    } = req.query;

    const query = { isActive: true };

    if (category) query.category = category;
    if (subCategory) query.subCategory = subCategory;
    if (search) query.name = { $regex: search, $options: 'i' };
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (rating) query.ratings = { $gte: Number(rating) };

    let sortOption = { createdAt: -1 };
    if (sort === 'price-asc') sortOption = { price: 1 };
    if (sort === 'price-desc') sortOption = { price: -1 };
    if (sort === 'popularity') sortOption = { sold: -1 };
    if (sort === 'rating') sortOption = { ratings: -1 };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .populate('subCategory', 'name slug')
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      products,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getFeaturedProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ isFeatured: true, isActive: true })
      .populate('category', 'name slug')
      .limit(8)
      .sort({ createdAt: -1 });
    res.json({ success: true, products });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name slug')
      .populate('subCategory', 'name slug');

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const relatedProducts = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
      isActive: true,
    }).limit(4);

    res.json({ success: true, product, relatedProducts });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      discountPrice,
      category,
      subCategory,
      stock,
      isFeatured,
      variants,
    } = req.body;

    let images = [];
    if (req.files?.length) {
      images = await uploadImages(req.files);
    }

    const product = await Product.create({
      name,
      description,
      price: Number(price),
      discountPrice: discountPrice ? Number(discountPrice) : 0,
      category,
      subCategory,
      stock: Number(stock),
      images,
      isFeatured: isFeatured === 'true' || isFeatured === true,
      variants: variants ? JSON.parse(variants) : [],
    });

    res.status(201).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const fields = [
      'name', 'description', 'price', 'discountPrice',
      'category', 'subCategory', 'stock', 'isFeatured', 'isActive',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (['price', 'discountPrice', 'stock'].includes(field)) {
          product[field] = Number(req.body[field]);
        } else if (field === 'isFeatured' || field === 'isActive') {
          product[field] = req.body[field] === 'true' || req.body[field] === true;
        } else {
          product[field] = req.body[field];
        }
      }
    });

    if (req.body.variants) {
      product.variants = JSON.parse(req.body.variants);
    }

    if (req.body.existingImages) {
      product.images = JSON.parse(req.body.existingImages);
    }

    if (req.files?.length) {
      const newImages = await uploadImages(req.files);
      product.images = [...product.images, ...newImages];
    }

    await product.save();
    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    await product.deleteOne();
    res.json({ success: true, message: 'Product deleted' });
  } catch (error) {
    next(error);
  }
};
