const express = require('express');
const hotelController = require('../controllers/hotelController');
const validate = require('../middleware/validate');
const { requireAuth, requireRole } = require('../middleware/auth');
const {
  idParam,
  hotelCreateRules,
  hotelUpdateRules,
  hotelListRules,
} = require('../validators');

const router = express.Router();

router.get('/', hotelListRules, validate, hotelController.getHotels);
router.get('/:id', idParam, validate, hotelController.getHotelById);
router.post(
  '/',
  requireAuth,
  requireRole('ADMIN'),
  hotelCreateRules,
  validate,
  hotelController.createHotel
);
router.put(
  '/:id',
  requireAuth,
  requireRole('ADMIN'),
  idParam,
  hotelUpdateRules,
  validate,
  hotelController.updateHotel
);
router.delete(
  '/:id',
  requireAuth,
  requireRole('ADMIN'),
  idParam,
  validate,
  hotelController.deleteHotel
);
router.get(
  '/:id/logs',
  requireAuth,
  requireRole('ADMIN'),
  idParam,
  validate,
  hotelController.getHotelLogs
);

module.exports = router;
