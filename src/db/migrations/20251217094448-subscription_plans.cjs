'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('subscription_plans', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      planCode: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: false,
        field: 'plan_code'
      },
      planName: {
        type: Sequelize.STRING(100),
        allowNull: true,
        field: 'plan_name'
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      monthlyPrice: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
        field: 'monthly_price'
      },
      yearlyPrice: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
        field: 'yearly_price'
      },
      currency: {
        type: Sequelize.STRING(3),
        defaultValue: 'USD'
      },
      trialDays: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        field: 'trial_days'
      },
      captionsPerMonth: {
        type: Sequelize.INTEGER,
        allowNull: true,
        field: 'captions_per_month'
      },
      captionsPerDay: {
        type: Sequelize.INTEGER,
        allowNull: true,
        field: 'captions_per_day'
      },
      features: {
        type: Sequelize.JSON,
        defaultValue: []
      },
      createdAt: {
        allowNull: true,
        type: Sequelize.DATE,
        field: 'created_at'
      },
      updatedAt: {
        allowNull: true,
        type: Sequelize.DATE,
        field: 'updated_at'
      }
    });

    await queryInterface.addIndex('subscription_plans', ['plan_code']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('subscription_plans');
  }
};