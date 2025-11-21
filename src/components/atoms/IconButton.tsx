import { IconButton as MuiIconButton, Tooltip } from '@mui/material';
import type React from 'react';

export interface IconButtonProps {
  icon: React.ReactNode;
  onClick?: () => void;
  tooltip?: string;
  variant?: 'default' | 'primary' | 'danger' | 'success';
  size?: 'small' | 'medium';
  disabled?: boolean;
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  onClick,
  tooltip,
  variant = 'default',
  size = 'small',
  disabled = false,
}) => {
  const getVariantClasses = () => {
    const baseClasses = 'transition-all duration-200';

    switch (variant) {
      case 'primary':
        return `${baseClasses} hover:bg-cyan-500/20 text-cyan-400 hover:text-cyan-300`;
      case 'danger':
        return `${baseClasses} hover:bg-rose-500/20 text-rose-400 hover:text-rose-300`;
      case 'success':
        return `${baseClasses} hover:bg-green-500/20 text-green-400 hover:text-green-300`;
      default:
        return `${baseClasses} hover:bg-white/10 text-gray-400 hover:text-white`;
    }
  };

  const button = (
    <MuiIconButton
      onClick={onClick}
      size={size}
      disabled={disabled}
      className={`${getVariantClasses()} !rounded-lg`}
    >
      {icon}
    </MuiIconButton>
  );

  return tooltip ? (
    <Tooltip title={tooltip} arrow placement="top">
      {button}
    </Tooltip>
  ) : (
    button
  );
};
