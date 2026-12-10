import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import http from 'http';
import { Server } from 'socket.io';
import socketHandler from './socket/socketHandler.js';
import rateLimit from 'express-rate-limit';

import usersRouter from './routes/users.js';
import healthRouter from './routes/health.js';
import authRoutes from './routes/auth.js';

const app = express();
const server = http.createServer(app);
const port = process.env.PORT || 3000;

app.use(cors());
app.use(helmet());
app.use(express.json());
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
app.use('/auth', authRoutes);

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

//curl -s http://localhost:3000/users/me -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjYjc1OWE4OS1kODg5LTQ1N2YtYTRlYS1lYzkzNTVkOWQzNDIiLCJuYW1lIjoic21va2V0ZXN0IiwiaWF0IjoxNzk2ODY1NDYwLCJleHAiOjE3OTc0NzAyNjB9.CoVnq78IkQnm-LgpBU-goKxNATIHBb6k8gVc2hk44Bw"