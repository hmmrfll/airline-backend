import { DataTypes, Model, Sequelize } from 'sequelize';

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';

export interface BookingAttributes {
	id: number;
	userId: number;
	status: BookingStatus;
	totalPrice: number;
	createdAt?: Date;
	updatedAt?: Date;
}

export interface BookingCreationAttributes extends Omit<BookingAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class Booking extends Model<BookingAttributes, BookingCreationAttributes> implements BookingAttributes {
	public id!: number;
	public userId!: number;
	public status!: BookingStatus;
	public totalPrice!: number;
	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;

	// Ассоциации
	public tickets?: any[];
}

export default function (sequelize: Sequelize) {
	Booking.init(
		{
			id: {
				type: DataTypes.INTEGER,
				autoIncrement: true,
				primaryKey: true,
			},
			userId: {
				type: DataTypes.INTEGER,
				allowNull: false,
				references: {
					model: 'users',
					key: 'id',
				},
			},
			status: {
				type: DataTypes.ENUM('pending', 'confirmed', 'cancelled'),
				allowNull: false,
				defaultValue: 'pending',
			},
			totalPrice: {
				type: DataTypes.DECIMAL(10, 2),
				allowNull: false,
			},
		},
		{
			sequelize,
			tableName: 'bookings',
			timestamps: true,
		},
	);

	return Booking;
}

