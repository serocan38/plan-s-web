import MoreVertIcon from '@mui/icons-material/MoreVert';
import { IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material';
import type React from 'react';
import { useState } from 'react';

export interface ActionMenuItem {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
  divider?: boolean;
}

interface ActionMenuProps {
  items: ActionMenuItem[];
  size?: 'small' | 'medium' | 'large';
}

export const ActionMenu: React.FC<ActionMenuProps> = ({ items, size = 'small' }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleItemClick = (onClick: () => void, event: React.MouseEvent) => {
    event.stopPropagation();
    onClick();
    handleClose();
  };

  const getTextColor = (variant?: string) => {
    switch (variant) {
      case 'primary':
        return '!text-cyan-400';
      case 'success':
        return '!text-green-400';
      case 'warning':
        return '!text-amber-400';
      case 'danger':
        return '!text-rose-400';
      default:
        return '!text-gray-300';
    }
  };

  const getHoverColor = (variant?: string) => {
    switch (variant) {
      case 'primary':
        return 'hover:!bg-cyan-500/10';
      case 'success':
        return 'hover:!bg-green-500/10';
      case 'warning':
        return 'hover:!bg-amber-500/10';
      case 'danger':
        return 'hover:!bg-rose-500/10';
      default:
        return 'hover:!bg-white/5';
    }
  };

  return (
    <>
      <IconButton
        onClick={handleClick}
        size={size}
        aria-label="actions"
        className="!text-gray-400 hover:!text-white transition-colors"
      >
        <MoreVertIcon fontSize={size} />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        onClick={(e) => e.stopPropagation()}
        PaperProps={{
          className:
            'glass-panel !bg-gray-900/95 !backdrop-blur-md !border !border-white/10 !shadow-xl',
          elevation: 0,
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        {items.map((item, index) => (
          <MenuItem
            key={`action-${index}-${item.label}`}
            onClick={(e) => handleItemClick(item.onClick, e)}
            className={`${getTextColor(item.variant)} ${getHoverColor(item.variant)} !py-2 !px-4 !min-w-[160px] transition-colors`}
            divider={item.divider}
          >
            <ListItemIcon className={`${getTextColor(item.variant)} !min-w-[36px]`}>
              {item.icon}
            </ListItemIcon>
            <ListItemText className={getTextColor(item.variant)}>{item.label}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};
