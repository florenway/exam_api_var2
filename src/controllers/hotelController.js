const prisma = require('../config/database');
const { logEntityAction } = require('../services/loggerService');

async function getHotels(req, res) {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const where = {};

  if (req.query.minRating !== undefined) {
    where.rating = { gte: parseFloat(req.query.minRating) };
  }

  if (req.query.city) {
    where.address = { contains: req.query.city };
  }

  const [hotels, total] = await Promise.all([
    prisma.hotel.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { rooms: true } } },
    }),
    prisma.hotel.count({ where }),
  ]);

  return res.json({
    success: true,
    data: hotels,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}

async function getHotelById(req, res) {
  const id = parseInt(req.params.id, 10);

  const hotel = await prisma.hotel.findUnique({
    where: { id },
    include: { rooms: true },
  });

  if (!hotel) {
    return res.status(404).json({ success: false, message: 'Отель не найден' });
  }

  return res.json({ success: true, data: hotel });
}

async function createHotel(req, res) {
  const { name, address, rating, description } = req.body;

  const hotel = await prisma.hotel.create({
    data: { name, address, rating, description },
  });

  await logEntityAction({
    entityType: 'Hotel',
    entityId: hotel.id,
    action: 'CREATE',
    userId: req.user.id,
    details: { name, address, rating },
  });

  return res.status(201).json({ success: true, data: hotel });
}

async function updateHotel(req, res) {
  const id = parseInt(req.params.id, 10);
  const { name, address, rating, description } = req.body;

  const existing = await prisma.hotel.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Отель не найден' });
  }

  const hotel = await prisma.hotel.update({
    where: { id },
    data: {
      ...(name !== undefined && { name }),
      ...(address !== undefined && { address }),
      ...(rating !== undefined && { rating }),
      ...(description !== undefined && { description }),
    },
  });

  await logEntityAction({
    entityType: 'Hotel',
    entityId: hotel.id,
    action: 'UPDATE',
    userId: req.user.id,
    details: req.body,
  });

  return res.json({ success: true, data: hotel });
}

async function deleteHotel(req, res) {
  const id = parseInt(req.params.id, 10);

  const existing = await prisma.hotel.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Отель не найден' });
  }

  await prisma.hotel.delete({ where: { id } });

  await logEntityAction({
    entityType: 'Hotel',
    entityId: id,
    action: 'DELETE',
    userId: req.user.id,
    details: { name: existing.name },
  });

  return res.json({ success: true, message: 'Отель удалён' });
}

async function getHotelLogs(req, res) {
  const id = parseInt(req.params.id, 10);

  const hotel = await prisma.hotel.findUnique({ where: { id } });
  if (!hotel) {
    return res.status(404).json({ success: false, message: 'Отель не найден' });
  }

  const logs = await prisma.entityLog.findMany({
    where: { entityType: 'Hotel', entityId: id },
    orderBy: { createdAt: 'desc' },
    include: { user: { select: { id: true, email: true, fullName: true } } },
  });

  return res.json({ success: true, data: logs });
}

module.exports = {
  getHotels,
  getHotelById,
  createHotel,
  updateHotel,
  deleteHotel,
  getHotelLogs,
};
