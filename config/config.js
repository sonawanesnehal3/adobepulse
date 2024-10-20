require('dotenv').config();

module.exports = {
    development: {
        username: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        host: process.env.DB_HOST,
        dialect: 'postgres',
    },
    metaGraph: {
        accessToken: process.env.META_GRAPH_ACCESS_TOKEN,
        apiUrl: 'https://graph.facebook.com/v12.0', // Example endpoint
    },
};
