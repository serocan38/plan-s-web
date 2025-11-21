import { Logout } from '@mui/icons-material';
import { AppBar, IconButton, Toolbar, Tooltip, Typography } from '@mui/material';
import type React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSnackbar } from '../../context/SnackbarContext';

export const Header: React.FC = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { showSuccess } = useSnackbar();

  const handleLogout = () => {
    logout();
    showSuccess('Successfully logged out');
    navigate('/login');
  };

  return (
    <AppBar position="static" className="!bg-transparent !shadow-none" elevation={0}>
      <div className="glass-panel !rounded-none border-b border-white/10">
        <Toolbar className="flex justify-between py-3">
          <Typography variant="h5" className="!font-bold !text-white">
            Plan-S Satellite Tracker
          </Typography>
          <Tooltip title="Logout">
            <IconButton onClick={handleLogout} color="inherit" size="large">
              <Logout />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </div>
    </AppBar>
  );
};
