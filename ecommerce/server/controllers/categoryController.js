import Category from '../models/Category.js';
import SubCategory from '../models/SubCategory.js';
import cloudinary from '../config/cloudinary.js';

const slugify = (text) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const uploadImage = (file) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'ecommerce/categories' },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    stream.end(file.buffer);
  });

export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.json({ success: true, categories });
  } catch (error) {
    next(error);
  }
};

export const getAllCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json({ success: true, categories });
  } catch (error) {
    next(error);
  }
};

export const getSubCategories = async (req, res, next) => {
  try {
    const subCategories = await SubCategory.find({
      category: req.params.id,
      isActive: true,
    }).sort({ name: 1 });
    res.json({ success: true, subCategories });
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const { name } = req.body;
    let image = '';

    if (req.file) {
      const result = await uploadImage(req.file);
      image = result.secure_url;
    }

    const category = await Category.create({
      name,
      slug: slugify(name),
      image,
    });

    res.status(201).json({ success: true, category });
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404);
      throw new Error('Category not found');
    }

    const { name, isActive } = req.body;
    if (name) {
      category.name = name;
      category.slug = slugify(name);
    }
    if (isActive !== undefined) category.isActive = isActive;

    if (req.file) {
      const result = await uploadImage(req.file);
      category.image = result.secure_url;
    }

    await category.save();
    res.json({ success: true, category });
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404);
      throw new Error('Category not found');
    }
    await SubCategory.deleteMany({ category: category._id });
    await category.deleteOne();
    res.json({ success: true, message: 'Category deleted' });
  } catch (error) {
    next(error);
  }
};

export const createSubCategory = async (req, res, next) => {
  try {
    const { name, category } = req.body;
    let image = '';

    if (req.file) {
      const result = await uploadImage(req.file);
      image = result.secure_url;
    }

    const subCategory = await SubCategory.create({
      name,
      slug: slugify(name),
      category,
      image,
    });

    res.status(201).json({ success: true, subCategory });
  } catch (error) {
    next(error);
  }
};

export const updateSubCategory = async (req, res, next) => {
  try {
    const subCategory = await SubCategory.findById(req.params.id);
    if (!subCategory) {
      res.status(404);
      throw new Error('SubCategory not found');
    }

    const { name, isActive } = req.body;
    if (name) {
      subCategory.name = name;
      subCategory.slug = slugify(name);
    }
    if (isActive !== undefined) subCategory.isActive = isActive;

    if (req.file) {
      const result = await uploadImage(req.file);
      subCategory.image = result.secure_url;
    }

    await subCategory.save();
    res.json({ success: true, subCategory });
  } catch (error) {
    next(error);
  }
};

export const deleteSubCategory = async (req, res, next) => {
  try {
    const subCategory = await SubCategory.findById(req.params.id);
    if (!subCategory) {
      res.status(404);
      throw new Error('SubCategory not found');
    }
    await subCategory.deleteOne();
    res.json({ success: true, message: 'SubCategory deleted' });
  } catch (error) {
    next(error);
  }
};
