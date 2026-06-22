const { body, param, query } = require('express-validator');

const idParam = param('id').isInt({ min: 1 }).withMessage('ID должен быть положительным целым числом');

const loginRules = [
  body('email').trim().isEmail().withMessage('Некорректный email'),
  body('password').notEmpty().withMessage('Пароль обязателен'),
];

const registerRules = [
  body('email').trim().isEmail().withMessage('Некорректный email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Пароль должен содержать минимум 6 символов'),
  body('fullName').trim().notEmpty().withMessage('Имя обязательно'),
];

const hotelCreateRules = [
  body('name').trim().notEmpty().withMessage('Название отеля обязательно'),
  body('address').trim().notEmpty().withMessage('Адрес обязателен'),
  body('rating')
    .isFloat({ min: 0, max: 5 })
    .withMessage('Рейтинг должен быть числом от 0 до 5'),
  body('description').trim().notEmpty().withMessage('Описание обязательно'),
];

const hotelUpdateRules = [
  body('name').optional().trim().notEmpty().withMessage('Название не может быть пустым'),
  body('address').optional().trim().notEmpty().withMessage('Адрес не может быть пустым'),
  body('rating')
    .optional()
    .isFloat({ min: 0, max: 5 })
    .withMessage('Рейтинг должен быть числом от 0 до 5'),
  body('description').optional().trim().notEmpty().withMessage('Описание не может быть пустым'),
];

const hotelListRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('page должен быть >= 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit должен быть от 1 до 100'),
  query('minRating').optional().isFloat({ min: 0, max: 5 }).withMessage('minRating от 0 до 5'),
  query('city').optional().trim().notEmpty().withMessage('city не может быть пустым'),
];

const roomCreateRules = [
  body('hotelId').isInt({ min: 1 }).withMessage('hotelId обязателен'),
  body('roomType').trim().notEmpty().withMessage('Тип номера обязателен'),
  body('pricePerNight')
    .isFloat({ min: 0 })
    .withMessage('Цена за ночь должна быть неотрицательным числом'),
  body('capacity').isInt({ min: 1 }).withMessage('Вместимость должна быть >= 1'),
  body('isAvailable').optional().isBoolean().withMessage('isAvailable должен быть boolean'),
];

const roomUpdateRules = [
  body('roomType').optional().trim().notEmpty().withMessage('Тип номера не может быть пустым'),
  body('pricePerNight')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Цена за ночь должна быть неотрицательным числом'),
  body('capacity').optional().isInt({ min: 1 }).withMessage('Вместимость должна быть >= 1'),
  body('isAvailable').optional().isBoolean().withMessage('isAvailable должен быть boolean'),
];

const bookingCreateRules = [
  body('roomId').isInt({ min: 1 }).withMessage('roomId обязателен'),
  body('checkIn').isISO8601().withMessage('checkIn должен быть датой в формате ISO 8601'),
  body('checkOut').isISO8601().withMessage('checkOut должен быть датой в формате ISO 8601'),
];

const bookingUpdateRules = [
  body('checkIn').optional().isISO8601().withMessage('checkIn должен быть датой в формате ISO 8601'),
  body('checkOut').optional().isISO8601().withMessage('checkOut должен быть датой в формате ISO 8601'),
  body('status')
    .optional()
    .isIn(['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'])
    .withMessage('Недопустимый статус бронирования'),
];

const bookingListRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('page должен быть >= 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit должен быть от 1 до 100'),
  query('status')
    .optional()
    .isIn(['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'])
    .withMessage('Недопустимый статус'),
];

const roomListRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('page должен быть >= 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit должен быть от 1 до 100'),
  query('hotelId').optional().isInt({ min: 1 }).withMessage('hotelId должен быть положительным числом'),
  query('isAvailable')
    .optional()
    .isIn(['true', 'false'])
    .withMessage('isAvailable должен быть true или false'),
];

module.exports = {
  idParam,
  loginRules,
  registerRules,
  hotelCreateRules,
  hotelUpdateRules,
  hotelListRules,
  roomCreateRules,
  roomUpdateRules,
  bookingCreateRules,
  bookingUpdateRules,
  bookingListRules,
  roomListRules,
};
