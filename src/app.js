const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const routes = require('./routes/index');
const { errorMiddleware } = require('./middleware/error.middleware');
const AppError = require('./utils/AppError');

const app = express();

app.use(helmet());
app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Server is running' });
});

app.use('/api', routes);

app.all('*', (req, res, next) => {
  next(new AppError('Route ' + req.originalUrl + ' not found.', 404));
});

app.use(errorMiddleware);

module.exports = app;
