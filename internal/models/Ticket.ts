import { DataTypes, Model, Sequelize } from 'sequelize';

export interface TicketAttributes {
	id: number;
	bookingId: number;
	flightId: number;
	passengerName: string;
	passengerPassport: string;
	seatNumber?: string | null;
	price: number;
	createdAt?: Date;
	updatedAt?: Date;
}

export interface TicketCreationAttributes extends Omit<TicketAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class Ticket extends Model<TicketAttributes, TicketCreationAttributes> implements TicketAttributes {
	public id!: number;
	public bookingId!: number;
	public flightId!: number;
	public passengerName!: string;
	public passengerPassport!: string;
	public seatNumber?: string | null;
	public price!: number;
	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;
}

export default function (sequelize: Sequelize) {
	Ticket.init(
		{
			id: {
				type: DataTypes.INTEGER,
				autoIncrement: true,
				primaryKey: true,
			},
			bookingId: {
				type: DataTypes.INTEGER,
				allowNull: false,
				references: {
					model: 'bookings',
					key: 'id',
				},
			},
			flightId: {
				type: DataTypes.INTEGER,
				allowNull: false,
				references: {
					model: 'flights',
					key: 'id',
				},
			},
			passengerName: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			passengerPassport: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			seatNumber: {
				type: DataTypes.STRING,
				allowNull: true,
			},
			price: {
				type: DataTypes.DECIMAL(10, 2),
				allowNull: false,
			},
		},
		{
			sequelize,
			tableName: 'tickets',
			timestamps: true,
		},
	);

	return Ticket;
}

