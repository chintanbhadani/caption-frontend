/* eslint-disable no-console */
'use strict';
import { Sequelize } from 'sequelize';
import dbConfig from '../db/config/config.cjs';
import { logger } from '../helper/logger.js';

const env = process.env.NODE_ENV || 'development';
const config = dbConfig[env];

const sequelize = new Sequelize(config.database, config.username, config.password ?? '', {
    host: config.host,
    dialect: config.dialect,
    port: config?.port ?? 5432,
    logging: false,
});

sequelize
    .authenticate()
    .then(() => {
        logger.error(`Server start`);

        console.log(`Database connected`);
    })
    .catch((error) => {
        logger.error(`Error in server start ${error}`);

        console.log(error);
    });

export default sequelize;
