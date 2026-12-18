import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config/env.js';
import playersRouter from './routes/players.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.NODE_ENV === 'production'
  ? process.env.FRONTEND_ORIGIN?.split(',') || false
  : 'http://localhost:5173'
}));
app.use(express.json({ limit: '20kb' }));
app.use('/api', rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false
}));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'DotaTrust API' });
});

app.use('/api/players', playersRouter);
app.use(notFound);
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`DotaTrust backend: http://localhost:${config.port}`);
});
