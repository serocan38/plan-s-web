import WarningIcon from '@mui/icons-material/Warning';
import type React from 'react';
import { Button } from '../../atoms/Button';
import { Dialog } from '../../atoms/Dialog';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'warning' | 'danger' | 'info';
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'warning',
}) => {
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  const getIconColor = () => {
    switch (variant) {
      case 'danger':
        return 'text-red-500';
      case 'warning':
        return 'text-yellow-500';
      case 'info':
        return 'text-blue-500';
      default:
        return 'text-yellow-500';
    }
  };

  const getConfirmVariant = () => {
    switch (variant) {
      case 'danger':
        return 'danger' as const;
      case 'warning':
        return 'warning' as const;
      case 'info':
        return 'primary' as const;
      default:
        return 'warning' as const;
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title={title} maxWidth="sm">
      <div className="flex items-start gap-4 mb-6">
        <div className={`flex-shrink-0 ${getIconColor()}`}>
          <WarningIcon className="w-8 h-8" />
        </div>
        <p className="text-gray-300 text-base leading-relaxed flex-1">{message}</p>
      </div>

      <div className="flex justify-end gap-3 mt-6">
        <Button onClick={onClose} variant="secondary">
          {cancelText}
        </Button>
        <Button onClick={handleConfirm} variant={getConfirmVariant()}>
          {confirmText}
        </Button>
      </div>
    </Dialog>
  );
};
