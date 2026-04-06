import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import http from 'http';
import { Server } from 'socket.io';
import notify from './middleware/notify.js';
import authTestRoute from './routes/test-route.js';
import authRoute from './routes/auth-routes.js';
import studentRoutes from './routes/student-routes.js';
import tenantRoutes from './routes/tenant-route.js';
import staffRoutes from './routes/staff-routes.js';
import parentRoutes from './routes/parent-route.js';
import lookupRoutes from './routes/lookup-route.js';

const app = express();
const PORT = Number.parseInt(process.env.PORT, 10) || 5000;
const allowedOrigins = [process.env.FRONTEND_ORIGIN || 'http://localhost:5173'];
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
});

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(notify(io));

app.use('/api/test', authTestRoute);
app.use('/api/auth', authRoute);
app.use('/api/student', studentRoutes);
app.use('/api/tenant', tenantRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/parent', parentRoutes);
app.use('/api/lookup', lookupRoutes);

app.get('/api/health', (req, res) => res.send('Everything is fine'));

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

server.listen(PORT, () => console.log(`Server has started on port ${PORT}`));
