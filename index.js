import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import http from 'http';
import { Server } from 'socket.io';
import socketHandler from './socket/socketHandler.js';
import rateLimit from 'express-rate-limit';

import usersRouter from './routes/users.js';
import healthRouter from './routes/health.js';

const app = express();
const server = http.createServer(app);
const port = process.env.PORT || 3000;

app.use(cors());
app.use(helmet());
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,   // 15-minute window
  max: 100,                    // 100 requests per window per IP
  standardHeaders: true,       // sends RateLimit-* headers
  legacyHeaders: false,
  message: { error: 'Too many requests, slow down.' },
});

app.use(apiLimiter);

app.use('/users', usersRouter);
app.use('/health', healthRouter);

const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

socketHandler(io);

app.get('/', (req, res) => {
  res.send('Welcome to Undead World API');
});

server.listen(port, () => {
  console.log(`Listening at http://localhost:${port}`);
});