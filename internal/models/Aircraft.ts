import { DataTypes, Model, Sequelize } from 'sequelize';

export interface AircraftAttributes {
	id: number;
	model: string;
	capacity: number;
	createdAt?: Date;
	updatedAt?: Date;
}

export interface AircraftCreationAttributes extends Omit<AircraftAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class Aircraft extends Model<AircraftAttributes, AircraftCreationAttributes> implements AircraftAttributes {
	public id!: number;
	public model!: string;
	public capacity!: number;
	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;
}

export default function (sequelize: Sequelize) {
	Aircraft.init(
		{
			id: {
				type: DataTypes.INTEGER,
				autoIncrement: true,
				primaryKey: true,
			},
			model: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			capacity: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
		},
		{
			sequelize,
			tableName: 'aircrafts',
			timestamps: true,
		},
	);

	return Aircraft;
}

