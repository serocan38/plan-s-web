import { Paper, Typography } from '@mui/material';
import type React from 'react';

export interface CardProps {
  title?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({
  title,
  children,
  action,
  className = '',
  noPadding = false,
}) => {
  return (
    <Paper
      className={`glass-panel glass-hover !rounded-xl overflow-hidden flex flex-col ${className}`}
      elevation={0}
    >
      {title && (
        <div className="px-5 py-4 border-b border-white/10 flex justify-between items-center flex-shrink-0">
          <Typography variant="h6" className="!text-white !font-semibold">
            {title}
          </Typography>
          {action && <div className="flex items-center gap-2">{action}</div>}
        </div>
      )}
      <div className={`${noPadding ? '' : 'p-5'} flex-1 overflow-auto`}>{children}</div>
    </Paper>
  );
};
