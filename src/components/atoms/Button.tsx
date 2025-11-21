import {
  CircularProgress,
  Button as MuiButton,
  type ButtonProps as MuiButtonProps,
} from '@mui/material';
import type React from 'react';

export interface ButtonProps extends Omit<MuiButtonProps, 'variant'> {
  variant?: 'primary' | 'secondary' | 'danger' | 'warning' | 'ghost';
  loading?: boolean;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  loading = false,
  disabled,
  children,
  fullWidth = false,
  ...props
}) => {
  const getVariantClasses = () => {
    const baseClasses = 'transition-all duration-200';

    switch (variant) {
      case 'primary':
        return `${baseClasses} bg-green-600 hover:bg-green-700 text-white`;
      case 'secondary':
        return `${baseClasses} bg-white/10 hover:bg-white/15 text-white border border-green-500/30`;
      case 'danger':
        return `${baseClasses} bg-rose-600 hover:bg-rose-700 text-white`;
      case 'warning':
        return `${baseClasses} bg-amber-600 hover:bg-amber-700 text-white`;
      case 'ghost':
        return `${baseClasses} bg-transparent hover:bg-green-500/10 text-white/80 hover:text-white`;
      default:
        return `${baseClasses} bg-green-600 hover:bg-green-700 text-white`;
    }
  };

  return (
    <MuiButton
      className={`${getVariantClasses()} ${fullWidth ? 'w-full' : ''} !normal-case !font-medium !rounded-lg !px-4 !py-2`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <CircularProgress size={18} className="!text-white" /> : children}
    </MuiButton>
  );
};
