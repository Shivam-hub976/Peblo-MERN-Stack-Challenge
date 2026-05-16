import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import noteRoutes from './routes/noteRoutes.js';

// Load env vars
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Middleware
app.use(cors()); // Allows your React app to talk to this API
app.use(express.json()); // Allows the server to accept JSON data in the body
app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);

// Root Route for testing
app.get('/', (req, res) => {
  res.send('Peblo AI API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});