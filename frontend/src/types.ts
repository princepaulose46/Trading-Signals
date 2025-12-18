export interface Signal {
    _id: string;
    symbol: string;
    action: 'BUY' | 'SELL';
    price: number;
    entry: number;
    stopLoss: number;
    target: number;
    timestamp: string;
    volume?: number;
    rsi?: number;
    fearIndex?: number;
}
