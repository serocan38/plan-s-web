import { SatelliteAlt, Visibility, VisibilityOff } from '@mui/icons-material';
import {
  Alert,
  Box,
  Button,
  Container,
  IconButton,
  InputAdornment,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSnackbar } from '../context/SnackbarContext';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { showSuccess } = useSnackbar();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      showSuccess('Successfully logged in!');
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      className="min-h-screen flex items-center justify-center bg-dark-bg"
      sx={{
        background: 'radial-gradient(ellipse at top, rgba(79, 142, 247, 0.1) 0%, transparent 50%)',
      }}
    >
      <Container maxWidth="sm">
        <Paper className="glass-panel p-8 rounded-lg" elevation={0}>
          <Box className="text-center mb-6">
            <SatelliteAlt className="!text-white h-20 w-20 mb-6" />
            <Typography variant="h4" className="!font-bold !text-white mb-2">
              Plan-S
            </Typography>
            <Typography variant="body2" className="!text-gray-400">
              Satellite Tracking System
            </Typography>
          </Box>

          <Typography variant="h5" className="!font-semibold !text-white mb-6 text-center">
            Login
          </Typography>

          <form onSubmit={handleSubmit}>
            {error && (
              <Alert severity="error" className="mb-4">
                {error}
              </Alert>
            )}

            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              fullWidth
              required
              disabled={loading}
              className="!mb-4"
            />

            <TextField
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
              required
              disabled={loading}
              className="!mb-4"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      disabled={loading}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={loading}
              className="!mb-4 !py-3"
            >
              {loading ? 'Logging in...' : 'Login'}
            </Button>

            <Typography variant="body2" className="!text-gray-400 text-center">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary-400 hover:text-primary-300">
                Register here
              </Link>
            </Typography>
          </form>
        </Paper>
      </Container>
    </Box>
  );
};

export default LoginPage;
