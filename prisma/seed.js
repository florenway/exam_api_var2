const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Заполнение базы данных...');

  await prisma.entityLog.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.room.deleteMany();
  await prisma.hotel.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@hotel.ru',
      passwordHash,
      fullName: 'Администратор Системы',
      role: 'ADMIN',
    },
  });

  const user = await prisma.user.create({
    data: {
      email: 'user@hotel.ru',
      passwordHash,
      fullName: 'Иван Петров',
      role: 'USER',
    },
  });

  const guest = await prisma.user.create({
    data: {
      email: 'guest@hotel.ru',
      passwordHash,
      fullName: 'Гость Тестовый',
      role: 'GUEST',
    },
  });

  const hotel1 = await prisma.hotel.create({
    data: {
      name: 'Гранд Отель Москва',
      address: 'г. Москва, ул. Тверская, д. 12',
      rating: 4.8,
      description: 'Роскошный отель в центре Москвы с видом на Кремль.',
    },
  });

  const hotel2 = await prisma.hotel.create({
    data: {
      name: 'Невский Палас',
      address: 'г. Санкт-Петербург, Невский проспект, д. 45',
      rating: 4.5,
      description: 'Исторический отель на Невском проспекте.',
    },
  });

  const hotel3 = await prisma.hotel.create({
    data: {
      name: 'Москва Центр',
      address: 'г. Москва, ул. Арбат, д. 8',
      rating: 4.2,
      description: 'Уютный бизнес-отель рядом с метро.',
    },
  });

  const room1 = await prisma.room.create({
    data: {
      hotelId: hotel1.id,
      roomType: 'Люкс',
      pricePerNight: 15000,
      capacity: 2,
      isAvailable: true,
    },
  });

  const room2 = await prisma.room.create({
    data: {
      hotelId: hotel1.id,
      roomType: 'Стандарт',
      pricePerNight: 8000,
      capacity: 2,
      isAvailable: true,
    },
  });

  const room3 = await prisma.room.create({
    data: {
      hotelId: hotel2.id,
      roomType: 'Делюкс',
      pricePerNight: 12000,
      capacity: 3,
      isAvailable: true,
    },
  });

  const room4 = await prisma.room.create({
    data: {
      hotelId: hotel3.id,
      roomType: 'Эконом',
      pricePerNight: 4500,
      capacity: 1,
      isAvailable: true,
    },
  });

  const checkInFar = new Date();
  checkInFar.setDate(checkInFar.getDate() + 14);
  const checkOutFar = new Date(checkInFar);
  checkOutFar.setDate(checkOutFar.getDate() + 3);

  const checkInNear = new Date();
  checkInNear.setDate(checkInNear.getDate() + 3);
  const checkOutNear = new Date(checkInNear);
  checkOutNear.setDate(checkOutNear.getDate() + 2);

  await prisma.booking.create({
    data: {
      userId: user.id,
      roomId: room1.id,
      checkIn: checkInFar,
      checkOut: checkOutFar,
      status: 'CONFIRMED',
      totalAmount: 3 * room1.pricePerNight,
    },
  });

  await prisma.booking.create({
    data: {
      userId: user.id,
      roomId: room2.id,
      checkIn: checkInNear,
      checkOut: checkOutNear,
      status: 'CONFIRMED',
      totalAmount: 2 * room2.pricePerNight,
    },
  });

  console.log('Посев завершён.');
  console.log('');
  console.log('Учётные записи (пароль для всех: password123):');
  console.log(`  ADMIN: admin@hotel.ru`);
  console.log(`  USER:  user@hotel.ru`);
  console.log(`  GUEST: guest@hotel.ru`);
  console.log('');
  console.log(`Отелей: 3, номеров: 4, бронирований: 2`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
