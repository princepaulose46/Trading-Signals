
export const NIFTY_50_SYMBOLS = [
    'ADANIENT', 'ADANIPORTS', 'APOLLOHOSP', 'ASIANPAINT', 'AXISBANK',
    'BAJAJ-AUTO', 'BAJFINANCE', 'BAJAJFINSV', 'BPCL', 'BHARTIARTL',
    'BRITANNIA', 'CIPLA', 'COALINDIA', 'DIVISLAB', 'DRREDDY',
    'EICHERMOT', 'GRASIM', 'HCLTECH', 'HDFCBANK', 'HDFCLIFE',
    'HEROMOTOCO', 'HINDALCO', 'HINDUNILVR', 'ICICIBANK', 'ITC',
    'INDUSINDBK', 'INFY', 'JSWSTEEL', 'KOTAKBANK', 'LTIM',
    'LT', 'M&M', 'MARUTI', 'NTPC', 'NESTLEIND',
    'ONGC', 'POWERGRID', 'RELIANCE', 'SBILIFE', 'SBIN',
    'SUNPHARMA', 'TCS', 'TATACONSUM', 'TATAMOTORS', 'TATASTEEL',
    'TECHM', 'TITAN', 'ULTRACEMCO', 'UPL', 'WIPRO', 'NIFTY'
];

export interface SignalPayload {
    symbol: string;
    action: 'BUY' | 'SELL';
    price: number;
    entry: number;
    stopLoss: number;
    target: number;
    volume?: number;
    rsi?: number;
    fearIndex?: number;
    passphrase?: string; // For security
}

export const validateSignal = (signal: SignalPayload): { valid: boolean; reason?: string } => {
    // 1. Symbol Check (Nifty 50)
    // TradingView might send "NSE:RELIANCE", so we strip exchange info
    const CleanSymbol = signal.symbol.replace('NSE:', '').toUpperCase();
    if (!NIFTY_50_SYMBOLS.includes(CleanSymbol)) {
        return { valid: false, reason: `Symbol ${CleanSymbol} is not in Nifty 50` };
    }

    // 2. Time Check (09:30 - 13:30 IST)
    const now = new Date();
    // IST Offset is +5.5 hours. 
    // We can just check the current hours in local time if the server is running in IST,
    // OR explicitly handle timezone. Since User is likely running this locally on Mac (IST),
    // we can use local time.
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();

    const timeInMinutes = currentHour * 60 + currentMinute;
    const startObj = 9 * 60 + 30; // 9:30 => 570
    const endObj = 13 * 60 + 30;  // 13:30 => 810

    if (timeInMinutes < startObj || timeInMinutes > endObj) {
        return { valid: false, reason: 'Market outside trading hours (09:30 - 13:30)' };
    }

    // 3. Profit/Loss Check
    const { entry, stopLoss, target, action } = signal;

    if (action === 'BUY') {
        const profitPercent = ((target - entry) / entry) * 100;
        const lossPercent = ((entry - stopLoss) / entry) * 100;

        if (profitPercent < 2) return { valid: false, reason: `Potential Profit ${profitPercent.toFixed(2)}% < 2%` };
        if (lossPercent > 1.5) return { valid: false, reason: `Potential Loss ${lossPercent.toFixed(2)}% > 1.5%` };
    } else if (action === 'SELL') {
        const profitPercent = ((entry - target) / entry) * 100;
        const lossPercent = ((stopLoss - entry) / entry) * 100;

        if (profitPercent < 2) return { valid: false, reason: `Potential Profit ${profitPercent.toFixed(2)}% < 2%` };
        if (lossPercent > 1.5) return { valid: false, reason: `Potential Loss ${lossPercent.toFixed(2)}% > 1.5%` };
    }

    return { valid: true };
};
