// src/app.js
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const pool = require('./dbconfig/db');
dotenv.config();

const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');
const registrationRoutes = require('./routes/registrations');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.json({ message: 'Event Registration API' }));

app.use('/auth', authRoutes);
app.use('/events', eventRoutes);
app.use('/registrations', registrationRoutes);

// 404
app.use((req, res) => res.status(404).json({ message: 'not found' }));
async function testDbConnection() {
  try {
    const [rows] = await pool.query('SELECT 1 + 1 AS result');
    console.log('✅ MySQL connected:', rows[0].result); 
  } catch (err) {
    console.error('❌ MySQL connection failed:', err);
    process.exit(1); 
  }
}


const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
testDbConnection();