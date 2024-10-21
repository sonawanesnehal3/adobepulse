require('dotenv').config(); // Load environment variables

const express = require('express');
const { sequelize } = require('./models/Post');
const postRoutes = require('./routes/postRoutes');
const aepRoutes = require('./routes/aepRoutes');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS
app.use(cors());
app.use(express.json());
app.use('/api/posts', postRoutes);
app.use('/api/aep', aepRoutes);


app.listen(PORT, async () => {
    console.log(`Server running on http://localhost:${PORT}`);
    try {
        await sequelize.sync();
        console.log('Database synchronized.');
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    }
});
