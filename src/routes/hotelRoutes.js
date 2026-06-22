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

/**
 * @swagger
 * /api/hotels:
 *   get:
 *     tags: [Hotels]
 *     summary: Список отелей с пагинацией и фильтрацией
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: minRating
 *         schema: { type: number }
 *         description: Минимальный рейтинг
 *       - in: query
 *         name: city
 *         schema: { type: string }
 *         description: Фильтр по городу (поиск в адресе)
 *     responses:
 *       200: { description: Список отелей }
 *       400: { description: Ошибка валидации }
 */
router.get('/', hotelListRules, validate, hotelController.getHotels);

/**
 * @swagger
 * /api/hotels/{id}:
 *   get:
 *     tags: [Hotels]
 *     summary: Получить отель по ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Данные отеля }
 *       404: { description: Не найден }
 */
router.get('/:id', idParam, validate, hotelController.getHotelById);

/**
 * @swagger
 * /api/hotels:
 *   post:
 *     tags: [Hotels]
 *     summary: Создать отель (только ADMIN)
 *     security: [{ bearerAuth: [] }]
 */
router.post(
  '/',
  requireAuth,
  requireRole('ADMIN'),
  hotelCreateRules,
  validate,
  hotelController.createHotel
);

/**
 * @swagger
 * /api/hotels/{id}:
 *   put:
 *     tags: [Hotels]
 *     summary: Обновить отель (только ADMIN)
 *     security: [{ bearerAuth: [] }]
 */
router.put(
  '/:id',
  requireAuth,
  requireRole('ADMIN'),
  idParam,
  hotelUpdateRules,
  validate,
  hotelController.updateHotel
);

/**
 * @swagger
 * /api/hotels/{id}:
 *   delete:
 *     tags: [Hotels]
 *     summary: Удалить отель (только ADMIN)
 *     security: [{ bearerAuth: [] }]
 */
router.delete(
  '/:id',
  requireAuth,
  requireRole('ADMIN'),
  idParam,
  validate,
  hotelController.deleteHotel
);

/**
 * @swagger
 * /api/hotels/{id}/logs:
 *   get:
 *     tags: [Hotels]
 *     summary: Логи операций с отелем (только ADMIN)
 *     security: [{ bearerAuth: [] }]
 */
router.get(
  '/:id/logs',
  requireAuth,
  requireRole('ADMIN'),
  idParam,
  validate,
  hotelController.getHotelLogs
);

module.exports = router;
