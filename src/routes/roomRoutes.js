const express = require('express');
const roomController = require('../controllers/roomController');
const validate = require('../middleware/validate');
const { requireAuth, requireRole } = require('../middleware/auth');
const { idParam, roomCreateRules, roomUpdateRules, roomListRules } = require('../validators');

const router = express.Router();

router.get('/', roomListRules, validate, roomController.getRooms);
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
