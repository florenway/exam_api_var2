const express = require('express');
const roomController = require('../controllers/roomController');
const validate = require('../middleware/validate');
const { requireAuth, requireRole } = require('../middleware/auth');
const { idParam, roomCreateRules, roomUpdateRules, roomListRules } = require('../validators');

const router = express.Router();

/**
 * @swagger
 * /api/rooms:
 *   get:
 *     tags: [Rooms]
 *     summary: Список номеров (доступно гостям)
 *     parameters:
 *       - in: query
 *         name: hotelId
 *         schema: { type: integer }
 *       - in: query
 *         name: isAvailable
 *         schema: { type: boolean }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 */
router.get('/', roomListRules, validate, roomController.getRooms);

/**
 * @swagger
 * /api/rooms/{id}:
 *   get:
 *     tags: [Rooms]
 *     summary: Получить номер по ID
 */
router.get('/:id', idParam, validate, roomController.getRoomById);

router.post(
  '/',
  requireAuth,
  requireRole('ADMIN'),
  roomCreateRules,
  validate,
  roomController.createRoom
);

router.put(
  '/:id',
  requireAuth,
  requireRole('ADMIN'),
  idParam,
  roomUpdateRules,
  validate,
  roomController.updateRoom
);

router.delete(
  '/:id',
  requireAuth,
  requireRole('ADMIN'),
  idParam,
  validate,
  roomController.deleteRoom
);

router.get(
  '/:id/logs',
  requireAuth,
  requireRole('ADMIN'),
  idParam,
  validate,
  roomController.getRoomLogs
);

module.exports = router;
