import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import connectDB from './config/database.js';
import authRoutes from './routes/authRoutes.js';

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/auth', authRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({
    message: 'Auth Service is running',
    status: 'ok',
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: err.message,
  });
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`Auth Service running on http://localhost:${PORT}`);
  console.log(`${'='.repeat(60)}\n`);
  console.log('Available endpoints:');
  console.log('  POST /auth/register');
  console.log('  POST /auth/login');
  console.log('  POST /auth/verify');
  console.log(`\n${'='.repeat(60)}\n`);
});
