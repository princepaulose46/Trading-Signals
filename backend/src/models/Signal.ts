import mongoose, { Document, Schema } from 'mongoose';

export interface ISignal extends Document {
    symbol: string;
    action: 'BUY' | 'SELL';
    price: number;
    entry: number;
    stopLoss: number;
    target: number;
    timestamp: Date;
    volume: number;
    rsi: number;
    fearIndex: number;
}

const SignalSchema: Schema = new Schema({
    symbol: { type: String, required: true },
    action: { type: String, required: true, enum: ['BUY', 'SELL'] },
    price: { type: Number, required: true },
    entry: { type: Number, required: true },
    stopLoss: { type: Number, required: true },
    target: { type: Number, required: true },
    timestamp: { type: Date, default: Date.now },
    volume: { type: Number },
    rsi: { type: Number },
    fearIndex: { type: Number }
});

// TTL Index: Expire after 48 hours (172800 seconds)
SignalSchema.index({ timestamp: 1 }, { expireAfterSeconds: 172800 });

export default mongoose.model<ISignal>('Signal', SignalSchema);
