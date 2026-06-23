const express = require('express');
const authController = require('../controllers/authController');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { loginRules, registerRules } = require('../validators');

const router = express.Router();

router.post('/login', loginRules, validate, authController.login);
router.post('/register', registerRules, validate, authController.register);
router.get('/profile', requireAuth, authController.getProfile);

module.exports = router;
