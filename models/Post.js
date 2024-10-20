const { Sequelize, DataTypes } = require('sequelize');
const config = require('../config/config.js');

const sequelize = new Sequelize(
    config.development.database,
    config.development.username,
    config.development.password,
    {
        host: config.development.host,
        dialect: config.development.dialect,
    }
);

// Define the Post model
const Post = sequelize.define('Post', {
    mediaType: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    caption: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    media: {
        type: DataTypes.TEXT,
    },
    commentCount: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    timestamp: {
        type: DataTypes.DATE,
    },
    likes: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    score: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
}, {
    timestamps: true, // Optional: manage createdAt and updatedAt
    //schema: 'adobepulse'
});

// Sync model with the database
(async () => {
    try {
        await sequelize.sync();
        console.log('Database & tables created!');
    } catch (error) {
        console.error('Unable to sync database:', error);
    }
})();

module.exports = { Post, sequelize };
