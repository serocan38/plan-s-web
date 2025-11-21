import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CloseIcon from '@mui/icons-material/Close';
import ExploreIcon from '@mui/icons-material/Explore';
import FlightLandIcon from '@mui/icons-material/FlightLand';
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff';
import HeightIcon from '@mui/icons-material/Height';
import {
  Alert,
  Box,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Paper,
  Typography,
} from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import satelliteService from '../../../services/satelliteService';
import type { GroundLocation, Satellite } from '../../../types/satellite';
import type { NextPassResponse } from '../../../types/service';

interface NextPassDialogProps {
  open: boolean;
  onClose: () => void;
  satellite: Satellite | null;
  userLocation?: GroundLocation;
}

const NextPassDialog = ({ open, onClose, satellite, userLocation }: NextPassDialogProps) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [passData, setPassData] = useState<NextPassResponse | null>(null);

  const fetchNextPass = useCallback(async () => {
    if (!satellite || !userLocation) return;

    setLoading(true);
    setError(null);

    try {
      const response = await satelliteService.getNextPass({
        noradId: satellite.noradId,
        groundLocation: userLocation,
        minElevation: 10,
        searchHours: 168, // 7 days
        tle: satellite.tle,
      });

      setPassData(response);
    } catch (err: any) {
      console.error('Error fetching next pass:', err);
      setError(err.response?.data?.error || err.message || 'Failed to calculate next pass');
    } finally {
      setLoading(false);
    }
  }, [satellite, userLocation]);

  useEffect(() => {
    if (open && satellite && userLocation) {
      fetchNextPass();
    } else {
      setPassData(null);
      setError(null);
    }
  }, [open, satellite, userLocation, fetchNextPass]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}m ${remainingSeconds}s`;
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        className: '!bg-slate-900/95 !backdrop-blur-xl',
      }}
    >
      <DialogTitle className="flex items-center justify-between !pb-2">
        <div className="flex items-center gap-2">
          <AccessTimeIcon className="text-blue-400" />
          <Typography variant="h6" className="!font-semibold !text-white">
            Next Pass
          </Typography>
        </div>
        <IconButton onClick={onClose} size="small" className="!text-white">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <Divider className="!border-white/10" />

      <DialogContent className="!pt-4">
        {satellite && (
          <Box className="mb-4">
            <Typography className="!text-gray-400 !text-sm">Satellite</Typography>
            <Typography className="!text-white !font-medium">{satellite.name}</Typography>
            <Typography className="!text-gray-500 !text-xs">
              NORAD ID: {satellite.noradId}
            </Typography>
          </Box>
        )}

        {loading && (
          <Box className="flex flex-col items-center justify-center py-8">
            <CircularProgress size={40} className="!text-blue-400 mb-4" />
            <Typography className="!text-gray-400">Calculating next pass...</Typography>
          </Box>
        )}

        {error && (
          <Alert
            severity="error"
            className="!bg-red-500/10 !text-red-400 !border !border-red-500/20"
          >
            {error}
          </Alert>
        )}

        {!loading && !error && passData?.pass && (
          <Box className="space-y-3">
            <Paper className="!bg-slate-800/50 !p-4 !rounded-lg !border !border-white/5">
              <div className="grid grid-cols-2 gap-4">
                {/* AOS - Acquisition of Signal */}
                <div className="flex items-start gap-3">
                  <FlightTakeoffIcon className="text-green-400 mt-1" fontSize="small" />
                  <div>
                    <Typography className="!text-gray-400 !text-xs !mb-1">
                      Rise Time (AOS)
                    </Typography>
                    <Typography className="!text-white !font-medium !text-sm">
                      {formatDate(passData.pass.aos)}
                    </Typography>
                    <Typography className="!text-gray-500 !text-xs">
                      Az: {Math.round(passData.pass.azimuthAos)}°
                    </Typography>
                  </div>
                </div>

                {/* LOS - Loss of Signal */}
                <div className="flex items-start gap-3">
                  <FlightLandIcon className="text-red-400 mt-1" fontSize="small" />
                  <div>
                    <Typography className="!text-gray-400 !text-xs !mb-1">
                      Set Time (LOS)
                    </Typography>
                    <Typography className="!text-white !font-medium !text-sm">
                      {formatDate(passData.pass.los)}
                    </Typography>
                    <Typography className="!text-gray-500 !text-xs">
                      Az: {Math.round(passData.pass.azimuthLos)}°
                    </Typography>
                  </div>
                </div>

                {/* Max Elevation */}
                <div className="flex items-start gap-3">
                  <HeightIcon className="text-blue-400 mt-1" fontSize="small" />
                  <div>
                    <Typography className="!text-gray-400 !text-xs !mb-1">Max Elevation</Typography>
                    <Typography className="!text-white !font-medium !text-sm">
                      {Math.round(passData.pass.maxElevation)}°
                    </Typography>
                    <Typography className="!text-gray-500 !text-xs">
                      Az: {Math.round(passData.pass.azimuthTca)}°
                    </Typography>
                  </div>
                </div>

                {/* Duration */}
                <div className="flex items-start gap-3">
                  <AccessTimeIcon className="text-purple-400 mt-1" fontSize="small" />
                  <div>
                    <Typography className="!text-gray-400 !text-xs !mb-1">Duration</Typography>
                    <Typography className="!text-white !font-medium !text-sm">
                      {formatDuration(passData.pass.duration)}
                    </Typography>
                  </div>
                </div>
              </div>
            </Paper>

            {/* Location Info */}
            {userLocation && (
              <Paper className="!bg-slate-800/30 !p-3 !rounded-lg !border !border-white/5">
                <div className="flex items-center gap-2 mb-2">
                  <ExploreIcon className="text-cyan-400" fontSize="small" />
                  <Typography className="!text-gray-400 !text-xs">Observer Location</Typography>
                </div>
                <Typography className="!text-white !text-sm">
                  {userLocation.latitude.toFixed(4)}°, {userLocation.longitude.toFixed(4)}°
                  {userLocation.altitude && ` (${Math.round(userLocation.altitude)}m)`}
                </Typography>
              </Paper>
            )}
          </Box>
        )}

        {!loading && !error && passData && !passData.pass && (
          <Alert
            severity="info"
            className="!bg-blue-500/10 !text-blue-400 !border !border-blue-500/20"
          >
            No visible passes found in the next 7 days with minimum elevation of 10°.
          </Alert>
        )}

        {!loading && !error && !userLocation && (
          <Alert
            severity="warning"
            className="!bg-yellow-500/10 !text-yellow-400 !border !border-yellow-500/20"
          >
            Location is required to calculate satellite passes.
          </Alert>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default NextPassDialog;
