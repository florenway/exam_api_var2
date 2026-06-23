const idPathParam = {
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'integer', minimum: 1 },
  description: 'ID записи',
};

const paginationQuery = [
  {
    name: 'page',
    in: 'query',
    schema: { type: 'integer', default: 1, minimum: 1 },
    description: 'Номер страницы',
  },
  {
    name: 'limit',
    in: 'query',
    schema: { type: 'integer', default: 10, minimum: 1, maximum: 100 },
    description: 'Записей на странице',
  },
];

const bearerSecurity = [{ bearerAuth: [] }];

const jsonBody = (schema) => ({
  required: true,
  content: {
    'application/json': { schema },
  },
});

const okResponse = (description) => ({ description });
const errorResponses = {
  400: okResponse('Ошибка валидации'),
  401: okResponse('Не авторизован'),
  403: okResponse('Нет доступа'),
  404: okResponse('Не найдено'),
};

const paths = {
  '/api/health': {
    get: {
      tags: ['System'],
      summary: 'Проверка работоспособности API',
      responses: {
        200: okResponse('Сервис работает'),
      },
    },
  },
  '/api/auth/login': {
    post: {
      tags: ['Auth'],
      summary: 'Вход в систему',
      requestBody: jsonBody({
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'user@hotel.ru' },
          password: { type: 'string', example: 'password123' },
        },
      }),
      responses: {
        200: okResponse('Успешный вход, в ответе поле token'),
        400: errorResponses[400],
        401: okResponse('Неверные учётные данные'),
      },
    },
  },
  '/api/auth/register': {
    post: {
      tags: ['Auth'],
      summary: 'Регистрация нового пользователя',
      requestBody: jsonBody({
        type: 'object',
        required: ['email', 'password', 'fullName'],
        properties: {
          email: { type: 'string', format: 'email', example: 'newuser@hotel.ru' },
          password: { type: 'string', minLength: 6, example: 'password123' },
          fullName: { type: 'string', example: 'Пётр Сидоров' },
        },
      }),
      responses: {
        201: okResponse('Пользователь создан'),
        400: errorResponses[400],
        409: okResponse('Email уже занят'),
      },
    },
  },
  '/api/auth/profile': {
    get: {
      tags: ['Auth'],
      summary: 'Профиль текущего пользователя',
      security: bearerSecurity,
      responses: {
        200: okResponse('Данные профиля'),
        401: errorResponses[401],
      },
    },
  },
  '/api/hotels': {
    get: {
      tags: ['Hotels'],
      summary: 'Список отелей с пагинацией и фильтрацией',
      parameters: [
        ...paginationQuery,
        {
          name: 'minRating',
          in: 'query',
          schema: { type: 'number', minimum: 0, maximum: 5 },
          description: 'Минимальный рейтинг',
        },
        {
          name: 'city',
          in: 'query',
          schema: { type: 'string' },
          description: 'Фильтр по городу (поиск в адресе)',
          example: 'Москва',
        },
      ],
      responses: {
        200: okResponse('Список отелей'),
        400: errorResponses[400],
      },
    },
    post: {
      tags: ['Hotels'],
      summary: 'Создать отель (только ADMIN)',
      security: bearerSecurity,
      requestBody: jsonBody({
        type: 'object',
        required: ['name', 'address', 'rating', 'description'],
        properties: {
          name: { type: 'string', example: 'Новый Отель' },
          address: { type: 'string', example: 'г. Москва, ул. Примерная, д. 1' },
          rating: { type: 'number', minimum: 0, maximum: 5, example: 4.5 },
          description: { type: 'string', example: 'Описание отеля' },
        },
      }),
      responses: {
        201: okResponse('Отель создан'),
        400: errorResponses[400],
        401: errorResponses[401],
        403: errorResponses[403],
      },
    },
  },
  '/api/hotels/{id}': {
    get: {
      tags: ['Hotels'],
      summary: 'Получить отель по ID',
      parameters: [idPathParam],
      responses: {
        200: okResponse('Данные отеля'),
        404: errorResponses[404],
      },
    },
    put: {
      tags: ['Hotels'],
      summary: 'Обновить отель (только ADMIN)',
      security: bearerSecurity,
      parameters: [idPathParam],
      requestBody: jsonBody({
        type: 'object',
        properties: {
          name: { type: 'string' },
          address: { type: 'string' },
          rating: { type: 'number', minimum: 0, maximum: 5 },
          description: { type: 'string' },
        },
      }),
      responses: {
        200: okResponse('Отель обновлён'),
        400: errorResponses[400],
        401: errorResponses[401],
        403: errorResponses[403],
        404: errorResponses[404],
      },
    },
    delete: {
      tags: ['Hotels'],
      summary: 'Удалить отель (только ADMIN)',
      security: bearerSecurity,
      parameters: [idPathParam],
      responses: {
        200: okResponse('Отель удалён'),
        401: errorResponses[401],
        403: errorResponses[403],
        404: errorResponses[404],
      },
    },
  },
  '/api/hotels/{id}/logs': {
    get: {
      tags: ['Hotels'],
      summary: 'Логи операций с отелем (только ADMIN)',
      security: bearerSecurity,
      parameters: [idPathParam],
      responses: {
        200: okResponse('Журнал операций'),
        401: errorResponses[401],
        403: errorResponses[403],
        404: errorResponses[404],
      },
    },
  },
  '/api/rooms': {
    get: {
      tags: ['Rooms'],
      summary: 'Список номеров (доступно гостям)',
      parameters: [
        ...paginationQuery,
        {
          name: 'hotelId',
          in: 'query',
          schema: { type: 'integer', minimum: 1 },
          description: 'Фильтр по ID отеля',
        },
        {
          name: 'isAvailable',
          in: 'query',
          schema: { type: 'string', enum: ['true', 'false'] },
          description: 'Фильтр по доступности',
        },
      ],
      responses: {
        200: okResponse('Список номеров'),
        400: errorResponses[400],
      },
    },
    post: {
      tags: ['Rooms'],
      summary: 'Создать номер (только ADMIN)',
      security: bearerSecurity,
      requestBody: jsonBody({
        type: 'object',
        required: ['hotelId', 'roomType', 'pricePerNight', 'capacity'],
        properties: {
          hotelId: { type: 'integer', minimum: 1, example: 1 },
          roomType: { type: 'string', example: 'Стандарт' },
          pricePerNight: { type: 'number', minimum: 0, example: 8000 },
          capacity: { type: 'integer', minimum: 1, example: 2 },
          isAvailable: { type: 'boolean', default: true },
        },
      }),
      responses: {
        201: okResponse('Номер создан'),
        400: errorResponses[400],
        401: errorResponses[401],
        403: errorResponses[403],
        404: okResponse('Отель не найден'),
      },
    },
  },
  '/api/rooms/{id}': {
    get: {
      tags: ['Rooms'],
      summary: 'Получить номер по ID',
      parameters: [idPathParam],
      responses: {
        200: okResponse('Данные номера'),
        404: errorResponses[404],
      },
    },
    put: {
      tags: ['Rooms'],
      summary: 'Обновить номер (только ADMIN)',
      security: bearerSecurity,
      parameters: [idPathParam],
      requestBody: jsonBody({
        type: 'object',
        properties: {
          roomType: { type: 'string' },
          pricePerNight: { type: 'number', minimum: 0 },
          capacity: { type: 'integer', minimum: 1 },
          isAvailable: { type: 'boolean' },
        },
      }),
      responses: {
        200: okResponse('Номер обновлён'),
        400: errorResponses[400],
        401: errorResponses[401],
        403: errorResponses[403],
        404: errorResponses[404],
      },
    },
    delete: {
      tags: ['Rooms'],
      summary: 'Удалить номер (только ADMIN)',
      security: bearerSecurity,
      parameters: [idPathParam],
      responses: {
        200: okResponse('Номер удалён'),
        401: errorResponses[401],
        403: errorResponses[403],
        404: errorResponses[404],
      },
    },
  },
  '/api/rooms/{id}/logs': {
    get: {
      tags: ['Rooms'],
      summary: 'Логи операций с номером (только ADMIN)',
      security: bearerSecurity,
      parameters: [idPathParam],
      responses: {
        200: okResponse('Журнал операций'),
        401: errorResponses[401],
        403: errorResponses[403],
        404: errorResponses[404],
      },
    },
  },
  '/api/bookings': {
    get: {
      tags: ['Bookings'],
      summary: 'Список бронирований (USER — свои, ADMIN — все)',
      security: bearerSecurity,
      parameters: [
        ...paginationQuery,
        {
          name: 'status',
          in: 'query',
          schema: {
            type: 'string',
            enum: ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'],
          },
          description: 'Фильтр по статусу',
        },
      ],
      responses: {
        200: okResponse('Список бронирований'),
        400: errorResponses[400],
        401: errorResponses[401],
      },
    },
    post: {
      tags: ['Bookings'],
      summary: 'Создать бронирование (USER, ADMIN)',
      security: bearerSecurity,
      requestBody: jsonBody({
        type: 'object',
        required: ['roomId', 'checkIn', 'checkOut'],
        properties: {
          roomId: { type: 'integer', minimum: 1, example: 2 },
          checkIn: {
            type: 'string',
            format: 'date-time',
            example: '2026-07-01T00:00:00.000Z',
          },
          checkOut: {
            type: 'string',
            format: 'date-time',
            example: '2026-07-05T00:00:00.000Z',
          },
        },
      }),
      responses: {
        201: okResponse('Бронирование создано'),
        400: errorResponses[400],
        401: errorResponses[401],
        404: okResponse('Номер не найден'),
      },
    },
  },
  '/api/bookings/{id}': {
    get: {
      tags: ['Bookings'],
      summary: 'Получить бронирование по ID',
      security: bearerSecurity,
      parameters: [idPathParam],
      responses: {
        200: okResponse('Данные бронирования'),
        401: errorResponses[401],
        403: errorResponses[403],
        404: errorResponses[404],
      },
    },
    put: {
      tags: ['Bookings'],
      summary: 'Обновить бронирование (только ADMIN)',
      security: bearerSecurity,
      parameters: [idPathParam],
      requestBody: jsonBody({
        type: 'object',
        properties: {
          checkIn: { type: 'string', format: 'date-time' },
          checkOut: { type: 'string', format: 'date-time' },
          status: {
            type: 'string',
            enum: ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'],
          },
        },
      }),
      responses: {
        200: okResponse('Бронирование обновлено'),
        400: errorResponses[400],
        401: errorResponses[401],
        403: errorResponses[403],
        404: errorResponses[404],
      },
    },
    delete: {
      tags: ['Bookings'],
      summary: 'Удалить бронирование (только ADMIN)',
      security: bearerSecurity,
      parameters: [idPathParam],
      responses: {
        200: okResponse('Бронирование удалено'),
        401: errorResponses[401],
        403: errorResponses[403],
        404: errorResponses[404],
      },
    },
  },
  '/api/bookings/{id}/cancel': {
    post: {
      tags: ['Bookings'],
      summary: 'Отмена бронирования (не позднее чем за 7 дней до заезда)',
      security: bearerSecurity,
      parameters: [idPathParam],
      responses: {
        200: okResponse('Бронирование отменено'),
        400: errorResponses[400],
        401: errorResponses[401],
        403: errorResponses[403],
        404: errorResponses[404],
      },
    },
  },
  '/api/bookings/{id}/logs': {
    get: {
      tags: ['Bookings'],
      summary: 'Логи операций с бронированием',
      security: bearerSecurity,
      parameters: [idPathParam],
      responses: {
        200: okResponse('Журнал операций'),
        401: errorResponses[401],
        403: errorResponses[403],
        404: errorResponses[404],
      },
    },
  },
};

module.exports = {
  openapi: '3.0.0',
  info: {
    title: 'Hotel Booking API — Вариант 1',
    version: '1.0.0',
    description:
      'REST API системы бронирования отелей. Данные передаются в формате JSON. ' +
      'Авторизация через JWT (Bearer token в заголовке Authorization). ' +
      'Тестовые аккаунты: admin@hotel.ru / user@hotel.ru (пароль: password123).',
  },
  servers: [{ url: 'http://localhost:3000', description: 'Локальный сервер' }],
  tags: [
    { name: 'System', description: 'Служебные эндпоинты' },
    { name: 'Auth', description: 'Авторизация и профиль' },
    { name: 'Hotels', description: 'Отели' },
    { name: 'Rooms', description: 'Номера' },
    { name: 'Bookings', description: 'Бронирования' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT-токен из POST /api/auth/login',
      },
    },
  },
  paths,
};
