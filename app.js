// app.js — build & export the Express app (no listen here)
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import healthRoutes from './routes/health.js';
import chatRoutes from './routes/chat.js';
import blockRoutes from './routes/blocks.js';
import adminRoutes from './routes/admin.js';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/health', healthRoutes);
app.use('/chat', chatRoutes);
app.use('/blocks', blockRoutes);
app.use('/admin', adminRoutes);

export default app;