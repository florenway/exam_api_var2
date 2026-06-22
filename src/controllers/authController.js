const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/database');
const config = require('../config');
const { logEntityAction } = require('../services/loggerService');

async function login(req, res) {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({
      success: false,
      message: 'Неверный email или пароль',
    });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );

  await logEntityAction({
    entityType: 'User',
    entityId: user.id,
    action: 'LOGIN',
    userId: user.id,
    details: { email: user.email },
  });

  return res.json({
    success: true,
    data: {
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    },
  });
}

async function register(req, res) {
  const { email, password, fullName } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(409).json({
      success: false,
      message: 'Пользователь с таким email уже существует',
    });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      fullName,
      role: 'USER',
    },
  });

  await logEntityAction({
    entityType: 'User',
    entityId: user.id,
    action: 'CREATE',
    userId: user.id,
    details: { email: user.email, role: user.role },
  });

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );

  return res.status(201).json({
    success: true,
    data: {
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    },
  });
}

async function getProfile(req, res) {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, email: true, fullName: true, role: true, createdAt: true },
  });

  if (!user) {
    return res.status(404).json({ success: false, message: 'Пользователь не найден' });
  }

  return res.json({ success: true, data: user });
}

module.exports = { login, register, getProfile };
