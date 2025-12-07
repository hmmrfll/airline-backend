'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('airports', [
      {
        code: 'SVO',
        name: 'Шереметьево',
        city: 'Москва',
        country: 'Россия',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        code: 'DME',
        name: 'Домодедово',
        city: 'Москва',
        country: 'Россия',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        code: 'LED',
        name: 'Пулково',
        city: 'Санкт-Петербург',
        country: 'Россия',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        code: 'AER',
        name: 'Сочи',
        city: 'Сочи',
        country: 'Россия',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        code: 'KRR',
        name: 'Пашковский',
        city: 'Краснодар',
        country: 'Россия',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        code: 'ROV',
        name: 'Платов',
        city: 'Ростов-на-Дону',
        country: 'Россия',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        code: 'KZN',
        name: 'Казань',
        city: 'Казань',
        country: 'Россия',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        code: 'UFA',
        name: 'Уфа',
        city: 'Уфа',
        country: 'Россия',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('airports', null, {});
  }
};

