import { DataTypes, Model, Sequelize } from 'sequelize';

export interface AirportAttributes {
	id: number;
	code: string;
	name: string;
	city: string;
	country: string;
	createdAt?: Date;
	updatedAt?: Date;
}

export interface AirportCreationAttributes extends Omit<AirportAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class Airport extends Model<AirportAttributes, AirportCreationAttributes> implements AirportAttributes {
	public id!: number;
	public code!: string;
	public name!: string;
	public city!: string;
	public country!: string;
	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;
}

export default function (sequelize: Sequelize) {
	Airport.init(
		{
			id: {
				type: DataTypes.INTEGER,
				autoIncrement: true,
				primaryKey: true,
			},
			code: {
				type: DataTypes.STRING(3),
				allowNull: false,
				unique: true,
			},
			name: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			city: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			country: {
				type: DataTypes.STRING,
				allowNull: false,
			},
		},
		{
			sequelize,
			tableName: 'airports',
			timestamps: true,
		},
	);

	return Airport;
}

