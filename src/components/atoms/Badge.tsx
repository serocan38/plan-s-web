import { Chip } from '@mui/material';
import type React from 'react';

export interface BadgeProps {
  label: string;
  variant?: 'success' | 'warning' | 'error' | 'info';
  size?: 'small' | 'medium';
}

export const Badge: React.FC<BadgeProps> = ({ label, variant = 'info', size = 'small' }) => {
  const getColorClass = () => {
    switch (variant) {
      case 'success':
        return '!bg-green-500/20 !text-green-400 !border-green-500/40';
      case 'warning':
        return '!bg-amber-500/20 !text-amber-400 !border-amber-500/40';
      case 'error':
        return '!bg-rose-500/20 !text-rose-400 !border-rose-500/40';
      case 'info':
        return '!bg-cyan-500/20 !text-cyan-400 !border-cyan-500/40';
      default:
        return '!bg-cyan-500/20 !text-cyan-400 !border-cyan-500/40';
    }
  };

  return (
    <Chip
      label={label}
      size={size}
      className={`${getColorClass()} !border !font-medium !rounded-md`}
    />
  );
};
