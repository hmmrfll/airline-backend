'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('aircrafts', [
      {
        model: 'Boeing 737-800',
        capacity: 189,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        model: 'Airbus A320',
        capacity: 180,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        model: 'Boeing 777-300ER',
        capacity: 365,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        model: 'Airbus A321',
        capacity: 220,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        model: 'Sukhoi Superjet 100',
        capacity: 98,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('aircrafts', null, {});
  }
};

