import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db';
import Signal from './models/Signal';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: "*", // Allow all for now, restrict in production
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(cors());
app.use(express.json());

// Connect Database
connectDB();

// Routes
import webhookRoutes from './routes/webhookRoutes';
import { initSocket } from './controllers/webhookController';

// ...

// Inject IO into controller
initSocket(io);

// API Routes
app.get('/', (req, res) => {
    res.send('Trade Signals API Running');
});

app.get('/api/signals', async (req, res) => {
    try {
        const signals = await Signal.find().sort({ timestamp: -1 }).limit(50);
        res.json(signals);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

app.use('/webhook', webhookRoutes);

// Socket.io Connection
io.on('connection', (socket) => {
    console.log('New client connected');
    socket.on('disconnect', () => {
        console.log('Client disconnected');
    });
});

const PORT = process.env.PORT || 4000;

httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
