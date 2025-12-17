// require('dotenv').config();


const config = {
    development: {
        username: process.env.DB_USER || 'postgres',
        password: process.env.DB_PWD || 'root',
        database: process.env.DB_NAME || 'creator_flow_db',
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        dialect: 'postgres',
    },
    production: {
        username: process.env.DB_USER || 'postgres',
        password: process.env.DB_PWD || 'root',
        database: process.env.DB_NAME || 'creator_flow_db',
        host: process.env.DB_HOST || 'localhost',
        dialect: 'postgres',
    },
};

module.exports = config;
