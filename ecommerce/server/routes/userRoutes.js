import express from 'express';
import multer from 'multer';
import { body } from 'express-validator';
import {
  getUsers,
  getUserById,
  updateProfile,
  changePassword,
  deleteUser,
  toggleBlockUser,
  createDeliveryPerson,
  getDeliveryPersons,
  toggleDeliveryPerson,
  getAnalytics,
  getDashboardStats,
} from '../controllers/userController.js';
import protect from '../middleware/authMiddleware.js';
import admin from '../middleware/adminMiddleware.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/dashboard', protect, admin, getDashboardStats);
router.get('/analytics', protect, admin, getAnalytics);
router.get('/delivery-persons', protect, admin, getDeliveryPersons);
router.post('/delivery-persons', protect, admin, createDeliveryPerson);
router.put('/delivery-persons/:id/toggle', protect, admin, toggleDeliveryPerson);
router.put('/profile', protect, upload.single('avatar'), updateProfile);
router.put(
  '/change-password',
  protect,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  ],
  changePassword
);
router.get('/', protect, admin, getUsers);
router.get('/:id', protect, admin, getUserById);
router.delete('/:id', protect, admin, deleteUser);
router.put('/:id/block', protect, admin, toggleBlockUser);

export default router;
