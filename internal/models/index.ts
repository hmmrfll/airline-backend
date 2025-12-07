import { Sequelize } from 'sequelize';
import config from '../../cmd/config';
import User from './User';
import Airport from './Airport';
import Aircraft from './Aircraft';
import Flight from './Flight';
import Booking from './Booking';
import Ticket from './Ticket';

const sequelize = new Sequelize(
	config.database.database,
	config.database.username,
	config.database.password,
	{
		host: config.database.host,
		port: config.database.port,
		dialect: config.database.dialect,
		logging: config.database.logging,
		pool: config.database.pool,
	},
);

const db = {
	sequelize,
	Sequelize,
	User: User(sequelize),
	Airport: Airport(sequelize),
	Aircraft: Aircraft(sequelize),
	Flight: Flight(sequelize),
	Booking: Booking(sequelize),
	Ticket: Ticket(sequelize),
};

// Define associations
db.User.hasMany(db.Booking, { foreignKey: 'userId', as: 'bookings' });
db.Booking.belongsTo(db.User, { foreignKey: 'userId', as: 'user' });

db.Booking.hasMany(db.Ticket, { foreignKey: 'bookingId', as: 'tickets' });
db.Ticket.belongsTo(db.Booking, { foreignKey: 'bookingId', as: 'booking' });

db.Flight.hasMany(db.Ticket, { foreignKey: 'flightId', as: 'tickets' });
db.Ticket.belongsTo(db.Flight, { foreignKey: 'flightId', as: 'flight' });

db.Airport.hasMany(db.Flight, { foreignKey: 'departureAirportId', as: 'departureFlights' });
db.Airport.hasMany(db.Flight, { foreignKey: 'arrivalAirportId', as: 'arrivalFlights' });
db.Flight.belongsTo(db.Airport, { foreignKey: 'departureAirportId', as: 'departureAirport' });
db.Flight.belongsTo(db.Airport, { foreignKey: 'arrivalAirportId', as: 'arrivalAirport' });

db.Aircraft.hasMany(db.Flight, { foreignKey: 'aircraftId', as: 'flights' });
db.Flight.belongsTo(db.Aircraft, { foreignKey: 'aircraftId', as: 'aircraft' });

export default db;

