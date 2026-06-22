const prisma = require('../config/database');
const { logEntityAction } = require('../services/loggerService');

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function calculateNights(checkIn, checkOut) {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  return Math.ceil((end - start) / MS_PER_DAY);
}

function validateBookingDates(checkIn, checkOut) {
  const inDate = new Date(checkIn);
  const outDate = new Date(checkOut);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  inDate.setHours(0, 0, 0, 0);
  outDate.setHours(0, 0, 0, 0);

  if (inDate < today) {
    return 'Дата заезда не может быть в прошлом';
  }

  if (outDate <= inDate) {
    return 'Дата выезда должна быть позже даты заезда';
  }

  return null;
}

function canCancelBooking(checkIn) {
  const inDate = new Date(checkIn);
  inDate.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysUntilCheckIn = Math.ceil((inDate - today) / MS_PER_DAY);
  return daysUntilCheckIn >= 7;
}

async function getBookings(req, res) {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const where = {};

  if (req.user.role === 'USER') {
    where.userId = req.user.id;
  }

  if (req.query.status) {
    where.status = req.query.status;
  }

  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, email: true, fullName: true } },
        room: {
          include: { hotel: { select: { id: true, name: true, address: true } } },
        },
      },
    }),
    prisma.booking.count({ where }),
  ]);

  return res.json({
    success: true,
    data: bookings,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
}

async function getBookingById(req, res) {
  const id = parseInt(req.params.id, 10);

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, email: true, fullName: true } },
      room: { include: { hotel: true } },
    },
  });

  if (!booking) {
    return res.status(404).json({ success: false, message: 'Бронирование не найдено' });
  }

  if (req.user.role === 'USER' && booking.userId !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'Нет доступа к чужому бронированию',
    });
  }

  return res.json({ success: true, data: booking });
}

async function createBooking(req, res) {
  const { roomId, checkIn, checkOut } = req.body;

  const dateError = validateBookingDates(checkIn, checkOut);
  if (dateError) {
    return res.status(400).json({ success: false, message: dateError });
  }

  const room = await prisma.room.findUnique({ where: { id: roomId } });
  if (!room) {
    return res.status(404).json({ success: false, message: 'Номер не найден' });
  }

  if (!room.isAvailable) {
    return res.status(400).json({ success: false, message: 'Номер недоступен для бронирования' });
  }

  const overlapping = await prisma.booking.findFirst({
    where: {
      roomId,
      status: { in: ['PENDING', 'CONFIRMED'] },
      checkIn: { lt: new Date(checkOut) },
      checkOut: { gt: new Date(checkIn) },
    },
  });

  if (overlapping) {
    return res.status(400).json({
      success: false,
      message: 'Номер уже забронирован на выбранные даты',
    });
  }

  const nights = calculateNights(checkIn, checkOut);
  const totalAmount = nights * room.pricePerNight;

  const booking = await prisma.booking.create({
    data: {
      userId: req.user.id,
      roomId,
      checkIn: new Date(checkIn),
      checkOut: new Date(checkOut),
      status: 'CONFIRMED',
      totalAmount,
    },
    include: {
      room: { include: { hotel: { select: { id: true, name: true } } } },
    },
  });

  await logEntityAction({
    entityType: 'Booking',
    entityId: booking.id,
    action: 'CREATE',
    userId: req.user.id,
    details: { roomId, checkIn, checkOut, totalAmount },
  });

  return res.status(201).json({ success: true, data: booking });
}

async function updateBooking(req, res) {
  const id = parseInt(req.params.id, 10);
  const { checkIn, checkOut, status } = req.body;

  const existing = await prisma.booking.findUnique({
    where: { id },
    include: { room: true },
  });

  if (!existing) {
    return res.status(404).json({ success: false, message: 'Бронирование не найдено' });
  }

  const newCheckIn = checkIn ? new Date(checkIn) : existing.checkIn;
  const newCheckOut = checkOut ? new Date(checkOut) : existing.checkOut;

  if (checkIn || checkOut) {
    const dateError = validateBookingDates(newCheckIn, newCheckOut);
    if (dateError) {
      return res.status(400).json({ success: false, message: dateError });
    }
  }

  let totalAmount = existing.totalAmount;
  if (checkIn || checkOut) {
    const nights = calculateNights(newCheckIn, newCheckOut);
    totalAmount = nights * existing.room.pricePerNight;
  }

  const booking = await prisma.booking.update({
    where: { id },
    data: {
      ...(checkIn && { checkIn: newCheckIn }),
      ...(checkOut && { checkOut: newCheckOut }),
      ...(status && { status }),
      ...(checkIn || checkOut ? { totalAmount } : {}),
    },
    include: {
      user: { select: { id: true, email: true, fullName: true } },
      room: { include: { hotel: { select: { id: true, name: true } } } },
    },
  });

  await logEntityAction({
    entityType: 'Booking',
    entityId: booking.id,
    action: 'UPDATE',
    userId: req.user.id,
    details: req.body,
  });

  return res.json({ success: true, data: booking });
}

async function cancelBooking(req, res) {
  const id = parseInt(req.params.id, 10);

  const booking = await prisma.booking.findUnique({ where: { id } });

  if (!booking) {
    return res.status(404).json({ success: false, message: 'Бронирование не найдено' });
  }

  if (req.user.role === 'USER' && booking.userId !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'Нет доступа к чужому бронированию',
    });
  }

  if (booking.status === 'CANCELLED') {
    return res.status(400).json({ success: false, message: 'Бронирование уже отменено' });
  }

  if (booking.status === 'COMPLETED') {
    return res.status(400).json({ success: false, message: 'Нельзя отменить завершённое бронирование' });
  }

  if (!canCancelBooking(booking.checkIn)) {
    return res.status(400).json({
      success: false,
      message: 'Отмена возможна только не позднее чем за 7 дней до даты заезда',
    });
  }

  const updated = await prisma.booking.update({
    where: { id },
    data: { status: 'CANCELLED' },
    include: {
      user: { select: { id: true, email: true, fullName: true } },
      room: { include: { hotel: { select: { id: true, name: true } } } },
    },
  });

  await logEntityAction({
    entityType: 'Booking',
    entityId: id,
    action: 'CANCEL',
    userId: req.user.id,
    details: { previousStatus: booking.status },
  });

  return res.json({ success: true, data: updated, message: 'Бронирование отменено' });
}

async function deleteBooking(req, res) {
  const id = parseInt(req.params.id, 10);

  const existing = await prisma.booking.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Бронирование не найдено' });
  }

  await prisma.booking.delete({ where: { id } });

  await logEntityAction({
    entityType: 'Booking',
    entityId: id,
    action: 'DELETE',
    userId: req.user.id,
    details: { userId: existing.userId, roomId: existing.roomId },
  });

  return res.json({ success: true, message: 'Бронирование удалено' });
}

async function getBookingLogs(req, res) {
  const id = parseInt(req.params.id, 10);

  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking) {
    return res.status(404).json({ success: false, message: 'Бронирование не найдено' });
  }

  if (req.user.role === 'USER' && booking.userId !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'Нет доступа к логам чужого бронирования',
    });
  }

  const logs = await prisma.entityLog.findMany({
    where: { entityType: 'Booking', entityId: id },
    orderBy: { createdAt: 'desc' },
    include: { user: { select: { id: true, email: true, fullName: true } } },
  });

  return res.json({ success: true, data: logs });
}

module.exports = {
  getBookings,
  getBookingById,
  createBooking,
  updateBooking,
  cancelBooking,
  deleteBooking,
  getBookingLogs,
};
