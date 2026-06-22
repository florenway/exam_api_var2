const express = require('express');
const authController = require('../controllers/authController');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { loginRules, registerRules } = require('../validators');

const router = express.Router();

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Вход в систему
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, example: user@example.com }
 *               password: { type: string, example: password123 }
 *     responses:
 *       200: { description: Успешный вход }
 *       400: { description: Ошибка валидации }
 *       401: { description: Неверные учётные данные }
 */
router.post('/login', loginRules, validate, authController.login);

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Регистрация нового пользователя
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password, fullName]
 *             properties:
 *               email: { type: string }
 *               password: { type: string, minLength: 6 }
 *               fullName: { type: string }
 *     responses:
 *       201: { description: Пользователь создан }
 *       400: { description: Ошибка валидации }
 *       409: { description: Email уже занят }
 */
router.post('/register', registerRules, validate, authController.register);

/**
 * @swagger
 * /api/auth/profile:
 *   get:
 *     tags: [Auth]
 *     summary: Профиль текущего пользователя
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Данные профиля }
 *       401: { description: Не авторизован }
 */
router.get('/profile', requireAuth, authController.getProfile);

module.exports = router;
