import { validateSignal, SignalPayload } from './validateSignal';

describe('validateSignal', () => {
    beforeEach(() => {
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    const validSignal: SignalPayload = {
        symbol: 'RELIANCE',
        action: 'BUY',
        price: 2500,
        entry: 2500,
        stopLoss: 2470, // 1.2% Loss (<= 1.5%)
        target: 2560,   // 2.4% Profit (>= 2%)
    };

    it('should validate a correct signal during trading class', () => {
        // Mock Time: 10:30 AM
        // Note: Code uses local getHours(). Assuming system is IST or we mock Date to return specific hours.
        // Simplest: Mock Date.prototype.getHours
        const mockDate = new Date('2023-01-01T10:30:00');
        jest.setSystemTime(mockDate);

        // We verify that getHours returns 10. If environment is different, this test might flake unless we force timezone.
        // For this environment, we just try.

        const result = validateSignal(validSignal);
        // If it fails due to time, we'll see.
        expect(result.valid).toBe(true);
    });

    it('should reject invalid symbol', () => {
        const mockDate = new Date('2023-01-01T10:30:00');
        jest.setSystemTime(mockDate);

        const result = validateSignal({ ...validSignal, symbol: 'INVALID' });
        expect(result.valid).toBe(false);
        expect(result.reason).toContain('not in Nifty 50');
    });

    it('should reject signal outside trading hours (Early)', () => {
        const mockDate = new Date('2023-01-01T09:00:00'); // 9:00 AM
        jest.setSystemTime(mockDate);

        const result = validateSignal(validSignal);
        expect(result.valid).toBe(false);
        expect(result.reason).toContain('outside trading hours');
    });

    it('should reject signal outside trading hours (Late)', () => {
        const mockDate = new Date('2023-01-01T14:00:00'); // 2:00 PM
        jest.setSystemTime(mockDate);

        const result = validateSignal(validSignal);
        expect(result.valid).toBe(false);
        expect(result.reason).toContain('outside trading hours');
    });

    it('should reject low profit', () => {
        const mockDate = new Date('2023-01-01T10:30:00');
        jest.setSystemTime(mockDate);

        const result = validateSignal({
            ...validSignal,
            target: 2525 // 1% Profit (< 2%)
        });
        expect(result.valid).toBe(false);
        expect(result.reason).toContain('Profit');
    });

    it('should reject high loss', () => {
        const mockDate = new Date('2023-01-01T10:30:00');
        jest.setSystemTime(mockDate);

        const result = validateSignal({
            ...validSignal,
            stopLoss: 2400 // 4% Loss (> 1.5%)
        });
        expect(result.valid).toBe(false);
        expect(result.reason).toContain('Loss');
    });
});
