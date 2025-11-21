import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConfirmDialog } from '../components/organisms';
import AddSatelliteDialog from '../components/organisms/dialogs/AddSatelliteDialog';
import EditSatelliteDialog from '../components/organisms/dialogs/EditSatelliteDialog';
import NextPassDialog from '../components/organisms/dialogs/NextPassDialog';
import SatellitePassDialog from '../components/organisms/dialogs/SatellitePassDialog';
import { DashboardTemplate } from '../components/templates/DashboardTemplate';
import { useAuth } from '../context/AuthContext';
import { useSnackbar } from '../context/SnackbarContext';
import satelliteService from '../services/satelliteService';
import websocketService from '../services/websocketService';
import type { Satellite } from '../types/satellite';
import { checkTLEFreshness } from '../utils/satelliteCalculations';

const DashboardPage = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const { showSuccess, showError, showInfo } = useSnackbar();
  const [satellites, setSatellites] = useState<Satellite[]>([]);
  const [selectedSatellite, setSelectedSatellite] = useState<Satellite | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [passDialogOpen, setPassDialogOpen] = useState(false);
  const [nextPassDialogOpen, setNextPassDialogOpen] = useState(false);
  const [nextPassSatellite, setNextPassSatellite] = useState<Satellite | null>(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [satelliteToDelete, setSatelliteToDelete] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
    altitude?: number;
  }>();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, isLoading, navigate]);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setUserLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          altitude: pos.coords.altitude || 0,
        }),
      (err) => console.error('Location error:', err)
    );
  }, []);

  const loadSatellites = useCallback(async () => {
    try {
      const data = await satelliteService.getAllSatellites();
      setSatellites(data);
      if (data.length === 0) showInfo('No satellites found. Add a satellite to get started.');
    } catch (error: any) {
      console.error('Failed to load satellites:', error);
      showError(error.response?.data?.error || 'Failed to load satellites');
    }
  }, [showInfo, showError]);

  useEffect(() => {
    loadSatellites();
  }, [loadSatellites]);

  useEffect(() => {
    websocketService.on('satellite:updated', (data: unknown) => {
      const satellite = data as Satellite;
      setSatellites((prev) => {
        const index = prev.findIndex((s) => s.id === satellite.id);
        return index >= 0
          ? [...prev.slice(0, index), satellite, ...prev.slice(index + 1)]
          : [...prev, satellite];
      });
      showSuccess(`Satellite updated: ${satellite.name}`);
    });

    websocketService.on('satellite:deleted', (data: unknown) => {
      const id = data as string;
      setSatellites((prev) => prev.filter((s) => s.id !== id));
      showInfo('Satellite deleted');
    });

    websocketService.connect();
    return () => websocketService.disconnect();
  }, [showSuccess, showInfo]);

  const handleDelete = async (id: string) => {
    setSatelliteToDelete(id);
    setConfirmDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!satelliteToDelete) return;
    try {
      await satelliteService.deleteSatellite(satelliteToDelete);
      setSatellites((prev) => prev.filter((s) => s.id !== satelliteToDelete));
      if (selectedSatellite?.id === satelliteToDelete) setSelectedSatellite(null);
      showSuccess('Satellite deleted successfully');
    } catch (error: any) {
      showError(error.response?.data?.error || 'Failed to delete satellite');
    } finally {
      setSatelliteToDelete(null);
      setConfirmDialogOpen(false);
    }
  };

  const handleUpdateTLE = async (id: string) => {
    try {
      showInfo('Updating TLE from Space-Track...');
      await satelliteService.refreshSatelliteTLE(id);
      showSuccess('TLE updated successfully');
    } catch (error: any) {
      console.error('TLE update failed:', error);
      showError(error.response?.data?.error || 'Failed to update TLE');
    }
  };

  const handleEdit = (satellite: Satellite) => {
    setSelectedSatellite(satellite);
    setEditDialogOpen(true);
  };

  const handleNextPass = (satellite: Satellite) => {
    setNextPassSatellite(satellite);
    setNextPassDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-bg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <DashboardTemplate
        satellites={satellites}
        selectedSatellite={selectedSatellite}
        onSelectSatellite={setSelectedSatellite}
        onAddSatellite={() => setAddDialogOpen(true)}
        onEditSatellite={handleEdit}
        onDeleteSatellite={handleDelete}
        onRefreshTLE={handleUpdateTLE}
        onCalculatePass={(satellite) => {
          setSelectedSatellite(satellite);
          setPassDialogOpen(true);
        }}
        onNextPass={handleNextPass}
        onRefreshAll={loadSatellites}
        checkTLEFreshness={checkTLEFreshness}
        userLocation={userLocation}
        currentTime={currentTime}
        onTimeChange={setCurrentTime}
        onResetTime={() => setCurrentTime(new Date())}
        onSatelliteClick={setSelectedSatellite}
      />

      <AddSatelliteDialog
        open={addDialogOpen}
        onClose={() => setAddDialogOpen(false)}
        onSuccess={() => {
          setAddDialogOpen(false);
          loadSatellites();
          showSuccess('Satellite added successfully');
        }}
      />

      <EditSatelliteDialog
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        satellite={selectedSatellite}
        onSuccess={() => {
          setEditDialogOpen(false);
          loadSatellites();
          showSuccess('Satellite updated successfully');
        }}
      />

      <SatellitePassDialog
        open={passDialogOpen}
        onClose={() => setPassDialogOpen(false)}
        satellite={selectedSatellite}
        userLocation={userLocation}
      />

      <ConfirmDialog
        open={confirmDialogOpen}
        onClose={() => {
          setConfirmDialogOpen(false);
          setSatelliteToDelete(null);
        }}
        onConfirm={confirmDelete}
        title="Delete Satellite"
        message="Are you sure you want to delete this satellite? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />

      <NextPassDialog
        open={nextPassDialogOpen}
        onClose={() => setNextPassDialogOpen(false)}
        satellite={nextPassSatellite}
        userLocation={userLocation}
      />
    </>
  );
};

export default DashboardPage;
