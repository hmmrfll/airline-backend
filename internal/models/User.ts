import { DataTypes, Model, Sequelize } from 'sequelize';

export interface UserAttributes {
	id: number;
	telegramId: string;
	firstName: string;
	lastName?: string;
	username?: string;
	email?: string;
	phone?: string;
	passportNumber?: string;
	createdAt?: Date;
	updatedAt?: Date;
}

export interface UserCreationAttributes extends Omit<UserAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
	public id!: number;
	public telegramId!: string;
	public firstName!: string;
	public lastName?: string;
	public username?: string;
	public email?: string;
	public phone?: string;
	public passportNumber?: string;
	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;
}

export default function (sequelize: Sequelize) {
	User.init(
		{
			id: {
				type: DataTypes.INTEGER,
				autoIncrement: true,
				primaryKey: true,
			},
			telegramId: {
				type: DataTypes.STRING,
				allowNull: false,
				unique: true,
			},
			firstName: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			lastName: {
				type: DataTypes.STRING,
				allowNull: true,
			},
			username: {
				type: DataTypes.STRING,
				allowNull: true,
			},
			email: {
				type: DataTypes.STRING,
				allowNull: true,
			},
			phone: {
				type: DataTypes.STRING,
				allowNull: true,
			},
			passportNumber: {
				type: DataTypes.STRING,
				allowNull: true,
			},
		},
		{
			sequelize,
			tableName: 'users',
			timestamps: true,
		},
	);

	return User;
}

