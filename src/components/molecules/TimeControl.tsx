import { TextField } from '@mui/material';
import type React from 'react';
import { Button } from '../atoms/Button';

export interface TimeControlProps {
  currentTime: Date;
  onTimeChange: (date: Date) => void;
  onReset: () => void;
}

export const TimeControl: React.FC<TimeControlProps> = ({ currentTime, onTimeChange, onReset }) => {
  return (
    <div className="flex items-center gap-3 glass-panel !py-2 !px-3 !rounded-lg">
      <TextField
        type="datetime-local"
        value={currentTime.toISOString().slice(0, 16)}
        onChange={(e) => onTimeChange(new Date(e.target.value))}
        size="small"
        className="!bg-white/5 !rounded-lg"
        InputProps={{
          className: '!text-white !text-sm',
        }}
      />

      <Button onClick={onReset} variant="secondary" size="small">
        Now
      </Button>
    </div>
  );
};
