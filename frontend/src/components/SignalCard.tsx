import React from 'react';
import type { Signal } from '../types';
import styles from './SignalCard.module.css';

interface Props {
  signal: Signal;
}

export const SignalCard: React.FC<Props> = ({ signal }) => {
  const isBuy = signal.action === 'BUY';
  const actionClass = isBuy ? styles.buy : styles.sell;

  return (
    <div className={`${styles.card} ${actionClass} animate-slide-in`}>
      <div className={styles.header}>
        <div className={styles.symbol}>{signal.symbol}</div>
        <div className={styles.badge}>{signal.action}</div>
      </div>
      
      <div className={styles['price-row']}>
        <span className={styles.priceLabel}>ENTRY</span>
        {signal.entry.toFixed(2)}
      </div>

      <div className={styles.details}>
        <div className={styles['detail-item']}>
          <span className={styles.label}>Stop Loss</span>
          <span className={styles.value} style={{ color: 'var(--accent-sell)' }}>
            {signal.stopLoss.toFixed(2)}
          </span>
        </div>
        <div className={styles['detail-item']}>
          <span className={styles.label}>Target</span>
          <span className={styles.value} style={{ color: 'var(--accent-buy)' }}>
            {signal.target.toFixed(2)}
          </span>
        </div>
        <div className={styles['detail-item']}>
          <span className={styles.label}>RSI</span>
          <span className={styles.value}>{signal.rsi || '-'}</span>
        </div>
      </div>

      <div className={styles.meta}>
        <span>Vol: {signal.volume?.toLocaleString() || 'N/A'}</span>
        <span>{new Date(signal.timestamp).toLocaleTimeString()}</span>
      </div>
    </div>
  );
};
