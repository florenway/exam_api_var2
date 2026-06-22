const express = require('express');
const bookingController = require('../controllers/bookingController');
const validate = require('../middleware/validate');
const { requireAuth, requireRole } = require('../middleware/auth');
const {
  idParam,
  bookingCreateRules,
  bookingUpdateRules,
  bookingListRules,
} = require('../validators');

const router = express.Router();

/**
 * @swagger
 * /api/bookings:
 *   get:
 *     tags: [Bookings]
 *     summary: Список бронирований (USER — свои, ADMIN — все)
 *     security: [{ bearerAuth: [] }]
 */
router.get(
  '/',
  requireAuth,
  requireRole('USER', 'ADMIN'),
  bookingListRules,
  validate,
  bookingController.getBookings
);

router.get(
  '/:id',
  requireAuth,
  requireRole('USER', 'ADMIN'),
  idParam,
  validate,
  bookingController.getBookingById
);

router.post(
  '/',
  requireAuth,
  requireRole('USER', 'ADMIN'),
  bookingCreateRules,
  validate,
  bookingController.createBooking
);

router.put(
  '/:id',
  requireAuth,
  requireRole('ADMIN'),
  idParam,
  bookingUpdateRules,
  validate,
  bookingController.updateBooking
);

/**
 * @swagger
 * /api/bookings/{id}/cancel:
 *   post:
 *     tags: [Bookings]
 *     summary: Отмена бронирования (не позднее чем за 7 дней до заезда)
 *     security: [{ bearerAuth: [] }]
 */
router.post(
  '/:id/cancel',
  requireAuth,
  requireRole('USER', 'ADMIN'),
  idParam,
  validate,
  bookingController.cancelBooking
);

router.delete(
  '/:id',
  requireAuth,
  requireRole('ADMIN'),
  idParam,
  validate,
  bookingController.deleteBooking
);

router.get(
  '/:id/logs',
  requireAuth,
  requireRole('USER', 'ADMIN'),
  idParam,
  validate,
  bookingController.getBookingLogs
);

module.exports = router;
