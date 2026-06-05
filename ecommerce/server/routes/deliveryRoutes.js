import express from 'express';
import {
  getMyDeliveries,
  markDelivered,
  getDeliveryHistory,
  getDeliveryDashboard,
} from '../controllers/deliveryController.js';
import protect from '../middleware/authMiddleware.js';
import delivery from '../middleware/deliveryMiddleware.js';

const router = express.Router();

router.get('/dashboard', protect, delivery, getDeliveryDashboard);
router.get('/my-deliveries', protect, delivery, getMyDeliveries);
router.get('/history', protect, delivery, getDeliveryHistory);
router.put('/:orderId/delivered', protect, delivery, markDelivered);

export default router;
