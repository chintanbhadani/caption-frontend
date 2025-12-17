import { Sequelize } from "sequelize";
import sequelize from "./index.js";

export const User = sequelize.define('users',
    {
        id: {
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
            type: Sequelize.INTEGER
        },
        name: {
            type: Sequelize.STRING(100),
            allowNull: true
        },
        email: {
            type: Sequelize.STRING(255),
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true
            }
        },
        password: {
            type: Sequelize.STRING(255),
            allowNull: false
        },
        isEmailVerified: {
            type: Sequelize.BOOLEAN,
            defaultValue: false,
            field: 'is_email_verified'
        },
        isActive: {
            type: Sequelize.BOOLEAN,
            defaultValue: true,
            field: 'is_active'
        },
        accountStatus: {
            type: Sequelize.ENUM('ACTIVE', 'SUSPENDED', 'DELETED'),
            defaultValue: 'ACTIVE',
            field: 'account_status'
        },
        createdAt: {
            allowNull: false,
            type: Sequelize.DATE,
            field: 'created_at'
        },
        updatedAt: {
            allowNull: false,
            type: Sequelize.DATE,
            field: 'updated_at'
        },
        deletedAt: {
            type: Sequelize.DATE,
            allowNull: true,
            field: 'deleted_at'
        }
    },
    {
        timestamps: true,
        paranoid: true,
    }
);