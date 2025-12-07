'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Получаем ID аэропортов и самолетов
    const airportsResult = await queryInterface.sequelize.query(
      "SELECT id, code FROM airports ORDER BY code",
      { type: Sequelize.QueryTypes.SELECT }
    );

    const aircraftsResult = await queryInterface.sequelize.query(
      "SELECT id, capacity FROM aircrafts ORDER BY id",
      { type: Sequelize.QueryTypes.SELECT }
    );

    const airports = airportsResult || [];
    const aircrafts = aircraftsResult || [];

    if (airports.length < 2 || aircrafts.length === 0) {
      console.log('Недостаточно данных для создания рейсов');
      return;
    }

    const flights = [];
    const now = new Date();

    // Создаем рейсы на ближайшие 30 дней
    for (let day = 0; day < 30; day++) {
      const date = new Date(now);
      date.setDate(date.getDate() + day);
      date.setHours(6 + Math.floor(Math.random() * 16), Math.floor(Math.random() * 60), 0, 0);

      // Москва - Санкт-Петербург
      const moscow = airports.find(a => a.code === 'SVO' || a.code === 'DME');
      const spb = airports.find(a => a.code === 'LED');
      if (moscow && spb) {
        const departureTime = new Date(date);
        const arrivalTime = new Date(departureTime);
        arrivalTime.setHours(arrivalTime.getHours() + 1, arrivalTime.getMinutes() + 30);

        const aircraft = aircrafts[Math.floor(Math.random() * aircrafts.length)];
        flights.push({
          flightNumber: `SU${1000 + day * 10 + 1}`,
          departureAirportId: moscow.id,
          arrivalAirportId: spb.id,
          aircraftId: aircraft.id,
          departureTime: departureTime,
          arrivalTime: arrivalTime,
          price: 5000 + Math.floor(Math.random() * 3000),
          availableSeats: aircraft.capacity - Math.floor(Math.random() * 50),
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }

      // Санкт-Петербург - Москва
      if (moscow && spb) {
        const departureTime = new Date(date);
        departureTime.setHours(10 + Math.floor(Math.random() * 8), Math.floor(Math.random() * 60), 0, 0);
        const arrivalTime = new Date(departureTime);
        arrivalTime.setHours(arrivalTime.getHours() + 1, arrivalTime.getMinutes() + 30);

        const aircraft = aircrafts[Math.floor(Math.random() * aircrafts.length)];
        flights.push({
          flightNumber: `SU${1000 + day * 10 + 2}`,
          departureAirportId: spb.id,
          arrivalAirportId: moscow.id,
          aircraftId: aircraft.id,
          departureTime: departureTime,
          arrivalTime: arrivalTime,
          price: 5000 + Math.floor(Math.random() * 3000),
          availableSeats: aircraft.capacity - Math.floor(Math.random() * 50),
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }

      // Москва - Сочи
      const sochi = airports.find(a => a.code === 'AER');
      if (moscow && sochi) {
        const departureTime = new Date(date);
        departureTime.setHours(8 + Math.floor(Math.random() * 6), Math.floor(Math.random() * 60), 0, 0);
        const arrivalTime = new Date(departureTime);
        arrivalTime.setHours(arrivalTime.getHours() + 2, arrivalTime.getMinutes() + 15);

        const aircraft = aircrafts[Math.floor(Math.random() * aircrafts.length)];
        flights.push({
          flightNumber: `SU${2000 + day * 10 + 1}`,
          departureAirportId: moscow.id,
          arrivalAirportId: sochi.id,
          aircraftId: aircraft.id,
          departureTime: departureTime,
          arrivalTime: arrivalTime,
          price: 8000 + Math.floor(Math.random() * 5000),
          availableSeats: aircraft.capacity - Math.floor(Math.random() * 50),
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }

      // Сочи - Москва
      if (moscow && sochi) {
        const departureTime = new Date(date);
        departureTime.setHours(14 + Math.floor(Math.random() * 6), Math.floor(Math.random() * 60), 0, 0);
        const arrivalTime = new Date(departureTime);
        arrivalTime.setHours(arrivalTime.getHours() + 2, arrivalTime.getMinutes() + 15);

        const aircraft = aircrafts[Math.floor(Math.random() * aircrafts.length)];
        flights.push({
          flightNumber: `SU${2000 + day * 10 + 2}`,
          departureAirportId: sochi.id,
          arrivalAirportId: moscow.id,
          aircraftId: aircraft.id,
          departureTime: departureTime,
          arrivalTime: arrivalTime,
          price: 8000 + Math.floor(Math.random() * 5000),
          availableSeats: aircraft.capacity - Math.floor(Math.random() * 50),
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
    }

    if (flights.length > 0) {
      await queryInterface.bulkInsert('flights', flights);
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('flights', null, {});
  }
};

