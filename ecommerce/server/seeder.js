import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from './models/User.js';
import Category from './models/Category.js';
import SubCategory from './models/SubCategory.js';
import Product from './models/Product.js';
import Coupon from './models/Coupon.js';
import DeliveryPerson from './models/DeliveryPerson.js';

dotenv.config();

const slugify = (text) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const categoriesData = [
  { name: 'Electronics', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400' },
  { name: 'Fashion', image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400' },
  { name: 'Food', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400' },
  { name: 'Home & Living', image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400' },
  { name: 'Sports', image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba7951?w=400' },
];

const subCategoriesMap = {
  Electronics: ['Smartphones', 'Laptops', 'Accessories'],
  Fashion: ['Men', 'Women', 'Kids'],
  Food: ['Snacks', 'Beverages', 'Organic'],
  'Home & Living': ['Furniture', 'Decor', 'Kitchen'],
  Sports: ['Fitness', 'Outdoor', 'Team Sports'],
};

const productImages = [
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
  'https://images.unsplash.com/photo-1572635196233-15949ead16a3?w=400',
  'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400',
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    await Category.deleteMany({});
    await SubCategory.deleteMany({});
    await Product.deleteMany({});
    await Coupon.deleteMany({});
    await DeliveryPerson.deleteMany({});

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@shop.com',
      password: 'Admin@123',
      role: 'admin',
    });

    const deliveryUser = await User.create({
      name: 'Delivery Person',
      email: 'delivery@shop.com',
      password: 'Delivery@123',
      role: 'delivery',
      phone: '0771234567',
    });

    await DeliveryPerson.create({ user: deliveryUser._id, vehicleType: 'bike' });

    const categories = [];
    for (const cat of categoriesData) {
      const category = await Category.create({
        name: cat.name,
        slug: slugify(cat.name),
        image: cat.image,
      });
      categories.push(category);
    }

    const subCategories = [];
    for (const category of categories) {
      const subs = subCategoriesMap[category.name] || [];
      for (const subName of subs) {
        const sub = await SubCategory.create({
          name: subName,
          slug: slugify(subName),
          category: category._id,
          image: productImages[Math.floor(Math.random() * productImages.length)],
        });
        subCategories.push({ sub, category });
      }
    }

    const productNames = [
      'Wireless Bluetooth Headphones', 'Smart Watch Pro', 'USB-C Hub Adapter',
      'Classic Denim Jacket', 'Running Sneakers', 'Cotton T-Shirt Pack',
      'Organic Green Tea', 'Premium Coffee Beans', 'Mixed Nuts Assortment',
      'Modern Table Lamp', 'Ceramic Dinner Set', 'Memory Foam Pillow',
      'Yoga Mat Premium', 'Resistance Bands Set', 'Camping Backpack',
      '4K Action Camera', 'Leather Wallet', 'Stainless Steel Bottle',
      'Wall Art Canvas', 'Protein Powder',
    ];

    for (let i = 0; i < 20; i++) {
      const { sub, category } = subCategories[i % subCategories.length];
      const basePrice = Math.floor(Math.random() * 15000) + 1000;
      const hasDiscount = Math.random() > 0.5;

      await Product.create({
        name: productNames[i],
        description: `High quality ${productNames[i]} with excellent features and durability. Perfect for everyday use.`,
        price: basePrice,
        discountPrice: hasDiscount ? Math.floor(basePrice * 0.8) : 0,
        images: [productImages[i % productImages.length]],
        category: category._id,
        subCategory: sub._id,
        stock: Math.floor(Math.random() * 100) + 10,
        sold: Math.floor(Math.random() * 50),
        ratings: Math.round((Math.random() * 2 + 3) * 10) / 10,
        numReviews: Math.floor(Math.random() * 20),
        variants: [
          { size: 'S', color: 'Black', stock: 10 },
          { size: 'M', color: 'White', stock: 15 },
          { size: 'L', color: 'Blue', stock: 8 },
        ],
        isFeatured: i < 8,
        isActive: true,
      });
    }

    const expiryDate = new Date();
    expiryDate.setMonth(expiryDate.getMonth() + 3);

    await Coupon.create({
      code: 'SAVE10',
      discountType: 'percentage',
      discountValue: 10,
      minOrderAmount: 2000,
      maxUses: 100,
      expiryDate,
      createdBy: admin._id,
    });

    await Coupon.create({
      code: 'FLAT500',
      discountType: 'fixed',
      discountValue: 500,
      minOrderAmount: 5000,
      maxUses: 50,
      expiryDate,
      createdBy: admin._id,
    });

    console.log('Seed data inserted successfully');
    console.log('Admin: admin@shop.com / Admin@123');
    console.log('Delivery: delivery@shop.com / Delivery@123');
    process.exit(0);
  } catch (error) {
    console.error('Seeder error:', error);
    process.exit(1);
  }
};

seed();
