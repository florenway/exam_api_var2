const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Hotel Booking API — Вариант 1',
      version: '1.0.0',
      description:
        'REST API системы бронирования отелей. Данные передаются в формате JSON. ' +
        'Авторизация через JWT (Bearer token в заголовке Authorization).',
    },
    servers: [{ url: 'http://localhost:3000', description: 'Локальный сервер' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
