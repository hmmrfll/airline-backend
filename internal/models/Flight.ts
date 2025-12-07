import { DataTypes, Model, Sequelize } from 'sequelize';

export interface FlightAttributes {
	id: number;
	flightNumber: string;
	departureAirportId: number;
	arrivalAirportId: number;
	aircraftId: number;
	departureTime: Date;
	arrivalTime: Date;
	price: number;
	availableSeats: number;
	createdAt?: Date;
	updatedAt?: Date;
}

export interface FlightCreationAttributes extends Omit<FlightAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class Flight extends Model<FlightAttributes, FlightCreationAttributes> implements FlightAttributes {
	public id!: number;
	public flightNumber!: string;
	public departureAirportId!: number;
	public arrivalAirportId!: number;
	public aircraftId!: number;
	public departureTime!: Date;
	public arrivalTime!: Date;
	public price!: number;
	public availableSeats!: number;
	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;
}

export default function (sequelize: Sequelize) {
	Flight.init(
		{
			id: {
				type: DataTypes.INTEGER,
				autoIncrement: true,
				primaryKey: true,
			},
			flightNumber: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			departureAirportId: {
				type: DataTypes.INTEGER,
				allowNull: false,
				references: {
					model: 'airports',
					key: 'id',
				},
			},
			arrivalAirportId: {
				type: DataTypes.INTEGER,
				allowNull: false,
				references: {
					model: 'airports',
					key: 'id',
				},
			},
			aircraftId: {
				type: DataTypes.INTEGER,
				allowNull: false,
				references: {
					model: 'aircrafts',
					key: 'id',
				},
			},
			departureTime: {
				type: DataTypes.DATE,
				allowNull: false,
			},
			arrivalTime: {
				type: DataTypes.DATE,
				allowNull: false,
			},
			price: {
				type: DataTypes.DECIMAL(10, 2),
				allowNull: false,
			},
			availableSeats: {
				type: DataTypes.INTEGER,
				allowNull: false,
				defaultValue: 0,
			},
		},
		{
			sequelize,
			tableName: 'flights',
			timestamps: true,
		},
	);

	return Flight;
}

