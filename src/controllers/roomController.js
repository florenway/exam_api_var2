const prisma = require('../config/database');
const { logEntityAction } = require('../services/loggerService');

async function getRooms(req, res) {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const where = {};

  if (req.query.hotelId) {
    where.hotelId = parseInt(req.query.hotelId, 10);
  }

  if (req.query.isAvailable !== undefined) {
    where.isAvailable = req.query.isAvailable === 'true';
  }

  const [rooms, total] = await Promise.all([
    prisma.room.findMany({
      where,
      skip,
      take: limit,
      orderBy: { id: 'asc' },
      include: { hotel: { select: { id: true, name: true, address: true } } },
    }),
    prisma.room.count({ where }),
  ]);

  return res.json({
    success: true,
    data: rooms,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
}

async function getRoomById(req, res) {
  const id = parseInt(req.params.id, 10);

  const room = await prisma.room.findUnique({
    where: { id },
    include: { hotel: true },
  });

  if (!room) {
    return res.status(404).json({ success: false, message: 'Номер не найден' });
  }

  return res.json({ success: true, data: room });
}

async function createRoom(req, res) {
  const { hotelId, roomType, pricePerNight, capacity, isAvailable } = req.body;

  const hotel = await prisma.hotel.findUnique({ where: { id: hotelId } });
  if (!hotel) {
    return res.status(404).json({ success: false, message: 'Отель не найден' });
  }

  const room = await prisma.room.create({
    data: {
      hotelId,
      roomType,
      pricePerNight,
      capacity,
      isAvailable: isAvailable !== undefined ? isAvailable : true,
    },
    include: { hotel: { select: { id: true, name: true } } },
  });

  await logEntityAction({
    entityType: 'Room',
    entityId: room.id,
    action: 'CREATE',
    userId: req.user.id,
    details: { hotelId, roomType, pricePerNight },
  });

  return res.status(201).json({ success: true, data: room });
}

async function updateRoom(req, res) {
  const id = parseInt(req.params.id, 10);
  const { roomType, pricePerNight, capacity, isAvailable } = req.body;

  const existing = await prisma.room.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Номер не найден' });
  }

  const room = await prisma.room.update({
    where: { id },
    data: {
      ...(roomType !== undefined && { roomType }),
      ...(pricePerNight !== undefined && { pricePerNight }),
      ...(capacity !== undefined && { capacity }),
      ...(isAvailable !== undefined && { isAvailable }),
    },
    include: { hotel: { select: { id: true, name: true } } },
  });

  await logEntityAction({
    entityType: 'Room',
    entityId: room.id,
    action: 'UPDATE',
    userId: req.user.id,
    details: req.body,
  });

  return res.json({ success: true, data: room });
}

async function deleteRoom(req, res) {
  const id = parseInt(req.params.id, 10);

  const existing = await prisma.room.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Номер не найден' });
  }

  await prisma.room.delete({ where: { id } });

  await logEntityAction({
    entityType: 'Room',
    entityId: id,
    action: 'DELETE',
    userId: req.user.id,
    details: { roomType: existing.roomType, hotelId: existing.hotelId },
  });

  return res.json({ success: true, message: 'Номер удалён' });
}

async function getRoomLogs(req, res) {
  const id = parseInt(req.params.id, 10);

  const room = await prisma.room.findUnique({ where: { id } });
  if (!room) {
    return res.status(404).json({ success: false, message: 'Номер не найден' });
  }

  const logs = await prisma.entityLog.findMany({
    where: { entityType: 'Room', entityId: id },
    orderBy: { createdAt: 'desc' },
    include: { user: { select: { id: true, email: true, fullName: true } } },
  });

  return res.json({ success: true, data: logs });
}

module.exports = {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
  getRoomLogs,
};
