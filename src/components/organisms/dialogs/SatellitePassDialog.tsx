import {
  Close as CloseIcon,
  MyLocation as MyLocationIcon,
  Satellite as SatelliteIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  TextField,
  Typography,
} from '@mui/material';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { useEffect, useState } from 'react';
import satelliteService from '../../../services/satelliteService';
import type { GroundLocation, Satellite } from '../../../types/satellite';

interface PassInfo {
  aos: string;
  tca: string;
  los: string;
  maxElevation: number;
  duration: number;
  azimuthAos: number;
  azimuthTca: number;
  azimuthLos: number;
  range: number;
}

interface SatellitePassDialogProps {
  open: boolean;
  onClose: () => void;
  satellite: Satellite | null;
  userLocation?: {
    latitude: number;
    longitude: number;
    altitude?: number;
  };
}

const SatellitePassDialog = ({
  open,
  onClose,
  satellite,
  userLocation,
}: SatellitePassDialogProps) => {
  const [groundLocation, setGroundLocation] = useState<GroundLocation>(() => {
    if (userLocation) {
      return {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        altitude: userLocation.altitude || 0,
      };
    }
    // No fallback values, will be set by user or browser geolocation
    return {
      latitude: 0,
      longitude: 0,
      altitude: 0,
    };
  });

  // Update groundLocation when userLocation changes
  useEffect(() => {
    if (userLocation) {
      setGroundLocation({
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        altitude: userLocation.altitude || 0,
      });
    }
  }, [userLocation]);
  const [passes, setPasses] = useState<PassInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [satelliteDetails, setSatelliteDetails] = useState<Satellite | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    const fetchSatelliteDetails = async () => {
      if (satellite && open) {
        setLoadingDetails(true);
        try {
          const details = await satelliteService.getSatelliteById(satellite.id);
          setSatelliteDetails(details);
        } catch (err) {
          console.error('Error fetching satellite details:', err);
        } finally {
          setLoadingDetails(false);
        }
      }
    };

    fetchSatelliteDetails();
  }, [satellite, open]);

  const handleCalculatePasses = async () => {
    if (!satellite) {
      setError('Satellite is not selected.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await satelliteService.predictPasses({
        noradId: satellite.noradId,
        groundLocation,
        maxPasses: 10,
        minElevation: 10,
        searchHours: 72,
      });

      setPasses(response.passes);

      if (response.passes.length === 0) {
        setError('No satellite passes found for this location in the next 72 hours.');
      }
    } catch (err: any) {
      console.error('Pass calculation error:', err);
      setError(err.response?.data?.error || 'An error occurred while calculating passes.');
    } finally {
      setLoading(false);
    }
  };

  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setGroundLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            altitude: position.coords.altitude || 0,
          });
        },
        (err) => {
          console.error('Could not get location:', err);
          setError('Could not get current location. Please enter manually.');
        }
      );
    } else {
      setError('Your browser does not support geolocation.');
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}m ${secs}s`;
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle className="!bg-dark-paper !text-white flex justify-between items-center">
        <span>Satellite Pass Calculation - {satellite?.name}</span>
        <IconButton onClick={onClose} size="small" className="!text-white">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent className="!bg-dark-paper !text-white">
        <Box className="mt-4">
          {/* Satellite Details Card */}
          {loadingDetails ? (
            <Card className="!bg-dark-bg mb-4">
              <CardContent className="flex justify-center">
                <CircularProgress size={24} />
              </CardContent>
            </Card>
          ) : satelliteDetails ? (
            <Card className="!bg-dark-bg mb-4">
              <CardContent>
                <div className="flex items-center gap-2 mb-3">
                  <SatelliteIcon className="!text-primary-400" />
                  <Typography variant="h6">Satellite Information</Typography>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <Typography variant="caption" className="!text-gray-400">
                      Name
                    </Typography>
                    <Typography className="!font-medium">{satelliteDetails.name}</Typography>
                  </div>
                  <div>
                    <Typography variant="caption" className="!text-gray-400">
                      NORAD ID
                    </Typography>
                    <Typography className="!font-medium">{satelliteDetails.noradId}</Typography>
                  </div>
                  <div>
                    <Typography variant="caption" className="!text-gray-400">
                      TLE Line 1
                    </Typography>
                    <Typography className="!font-mono !text-xs !text-gray-300 break-all">
                      {satelliteDetails.tle.line1.substring(0, 30)}...
                    </Typography>
                  </div>
                  <div>
                    <Typography variant="caption" className="!text-gray-400">
                      TLE Line 2
                    </Typography>
                    <Typography className="!font-mono !text-xs !text-gray-300 break-all">
                      {satelliteDetails.tle.line2.substring(0, 30)}...
                    </Typography>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : null}

          <Card className="!bg-dark-bg mb-4">
            <CardContent>
              <div className="flex justify-between items-center mb-3">
                <Typography variant="h6">Ground Station Location</Typography>
                <Button
                  startIcon={<MyLocationIcon />}
                  onClick={handleUseCurrentLocation}
                  size="small"
                  variant="outlined"
                  className="!border-primary-500 !text-primary-500"
                >
                  Use My Location
                </Button>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <TextField
                  label="Latitude (°)"
                  type="number"
                  value={groundLocation.latitude}
                  onChange={(e) =>
                    setGroundLocation({ ...groundLocation, latitude: parseFloat(e.target.value) })
                  }
                  fullWidth
                  size="small"
                  inputProps={{ step: 0.0001, min: -90, max: 90 }}
                />
                <TextField
                  label="Longitude (°)"
                  type="number"
                  value={groundLocation.longitude}
                  onChange={(e) =>
                    setGroundLocation({ ...groundLocation, longitude: parseFloat(e.target.value) })
                  }
                  fullWidth
                  size="small"
                  inputProps={{ step: 0.0001, min: -180, max: 180 }}
                />
                <TextField
                  label="Altitude (m)"
                  type="number"
                  value={groundLocation.altitude || 0}
                  onChange={(e) =>
                    setGroundLocation({ ...groundLocation, altitude: parseFloat(e.target.value) })
                  }
                  fullWidth
                  size="small"
                  inputProps={{ min: 0, max: 10000 }}
                />
              </div>
              <Button
                startIcon={<SearchIcon />}
                variant="contained"
                color="primary"
                onClick={handleCalculatePasses}
                disabled={loading}
                fullWidth
                className="!mt-4"
              >
                {loading ? <CircularProgress size={24} /> : 'Calculate Passes (Next 72 Hours)'}
              </Button>
            </CardContent>
          </Card>

          {error && (
            <Alert severity="warning" className="mb-4">
              {error}
            </Alert>
          )}

          {passes.length > 0 && (
            <Card className="!bg-dark-bg">
              <CardContent>
                <Typography variant="h6" className="mb-3">
                  Found {passes.length} Passes
                </Typography>
                {passes.map((pass, idx) => {
                  const passId = `${pass.aos}_${pass.maxElevation}`;
                  return (
                    <Box
                      key={passId}
                      className="mb-6 last:mb-0 p-4 rounded-lg bg-white/5 border border-green-500/20"
                    >
                      <div className="flex justify-between items-center mb-4">
                        <Typography className="!font-bold !text-green-400 !text-lg">
                          Pass #{idx + 1}
                        </Typography>
                        <Typography className="!text-green-400 !font-bold !text-lg">
                          Max Elevation: {pass.maxElevation.toFixed(1)}°
                        </Typography>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between gap-8">
                          <div className="flex-1">
                            <div className="text-gray-400 text-xs uppercase tracking-wider mb-1">
                              AOS (Rise)
                            </div>
                            <div className="font-mono text-lg font-semibold">
                              {format(new Date(pass.aos), 'HH:mm:ss', { locale: tr })}
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="text-gray-400 text-xs uppercase tracking-wider mb-1">
                              TCA (Peak)
                            </div>
                            <div className="font-mono text-lg font-semibold">
                              {format(new Date(pass.tca), 'HH:mm:ss', { locale: tr })}
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="text-gray-400 text-xs uppercase tracking-wider mb-1">
                              LOS (Set)
                            </div>
                            <div className="font-mono text-lg font-semibold">
                              {format(new Date(pass.los), 'HH:mm:ss', { locale: tr })}
                            </div>
                          </div>
                        </div>

                        <Divider className="!border-gray-700/50" />

                        <div className="flex justify-between gap-8">
                          <div className="flex-1">
                            <div className="text-gray-400 text-xs uppercase tracking-wider mb-1">
                              Duration
                            </div>
                            <div className="text-base">{formatDuration(pass.duration)}</div>
                          </div>
                          <div className="flex-1">
                            <div className="text-gray-400 text-xs uppercase tracking-wider mb-1">
                              Date
                            </div>
                            <div className="text-base">
                              {format(new Date(pass.aos), 'dd MMM yyyy', { locale: tr })}
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-between gap-8">
                          <div className="flex-1">
                            <div className="text-gray-400 text-xs uppercase tracking-wider mb-1">
                              Azimuth (AOS → TCA → LOS)
                            </div>
                            <div className="text-sm">
                              {pass.azimuthAos.toFixed(1)}° → {pass.azimuthTca.toFixed(1)}° →{' '}
                              {pass.azimuthLos.toFixed(1)}°
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="text-gray-400 text-xs uppercase tracking-wider mb-1">
                              Closest Range
                            </div>
                            <div className="text-base">{pass.range.toFixed(1)} km</div>
                          </div>
                        </div>
                      </div>
                    </Box>
                  );
                })}
              </CardContent>
            </Card>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default SatellitePassDialog;
