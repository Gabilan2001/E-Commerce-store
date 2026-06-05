import express from 'express';
import multer from 'multer';
import {
  getCategories,
  getAllCategories,
  getSubCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  createSubCategory,
  updateSubCategory,
  deleteSubCategory,
} from '../controllers/categoryController.js';
import protect from '../middleware/authMiddleware.js';
import admin from '../middleware/adminMiddleware.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/', getCategories);
router.get('/all', protect, admin, getAllCategories);
router.get('/:id/subcategories', getSubCategories);
router.post('/', protect, admin, upload.single('image'), createCategory);
router.put('/:id', protect, admin, upload.single('image'), updateCategory);
router.delete('/:id', protect, admin, deleteCategory);
router.post('/subcategory', protect, admin, upload.single('image'), createSubCategory);
router.put('/subcategory/:id', protect, admin, upload.single('image'), updateSubCategory);
router.delete('/subcategory/:id', protect, admin, deleteSubCategory);

export default router;
