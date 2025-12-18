import { Request, Response } from 'express';
import { Server } from 'socket.io';
import Signal from '../models/Signal';
import { validateSignal, SignalPayload } from '../utils/validateSignal';

let io: Server;

export const initSocket = (ioInstance: Server) => {
    io = ioInstance;
};

export const handleWebhook = async (req: Request, res: Response): Promise<void> => {
    try {
        const payload: SignalPayload = req.body;
        console.log('Received Signal:', payload);

        // Security Check (Basic Passphrase)
        if (process.env.WEBHOOK_SECRET && payload.passphrase !== process.env.WEBHOOK_SECRET) {
            console.log('Invalid Passphrase');
            res.status(401).json({ message: 'Unauthorized' });
            return;
        }

        const validation = validateSignal(payload);
        if (!validation.valid) {
            console.log(`Signal Ignored: ${validation.reason}`);
            // Return 200 to acknowledge receipt to TradingView, but log reason
            res.status(200).json({ status: 'ignored', reason: validation.reason });
            return;
        }

        const cleanSymbol = payload.symbol.replace('NSE:', '').toUpperCase();

        const newSignal = new Signal({
            ...payload,
            symbol: cleanSymbol,
            timestamp: new Date()
        });

        await newSignal.save();

        // Emit to Frontend
        if (io) {
            io.emit('new-signal', newSignal);
        } else {
            console.warn('Socket.io not initialized, signal not broadcasted');
        }

        res.status(201).json({ status: 'success', signal: newSignal });

    } catch (error) {
        console.error('Webhook Error:', error);
        res.status(500).send('Server Error');
    }
};
