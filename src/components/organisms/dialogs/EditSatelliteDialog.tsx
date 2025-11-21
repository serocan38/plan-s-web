import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from '@mui/material';
import { useEffect, useState } from 'react';
import satelliteService from '../../../services/satelliteService';
import type { Satellite } from '../../../types/satellite';

interface EditSatelliteDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  satellite: Satellite | null;
}

const EditSatelliteDialog = ({ open, onClose, onSuccess, satellite }: EditSatelliteDialogProps) => {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (satellite && open) {
      setName(satellite.name);
      setError(null);
    }
  }, [satellite, open]);

  const handleUpdate = async () => {
    if (!satellite || !name.trim()) {
      setError('Satellite name is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await satelliteService.updateSatellite(satellite.id, { name: name.trim() });
      onSuccess();
      onClose();
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.error || err.message || 'Error occurred while updating satellite';
      setError(errorMsg);
      console.error('Update satellite error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Edit Satellite Name</DialogTitle>
      <DialogContent>
        <div className="space-y-4 pt-2">
          {error && (
            <Alert severity="error" className="mb-4">
              {error}
            </Alert>
          )}

          {satellite && (
            <>
              <Alert severity="info" className="mb-4">
                You can only change the satellite name. NORAD ID and TLE data cannot be modified
                directly.
              </Alert>

              <TextField
                fullWidth
                label="NORAD ID"
                value={satellite.noradId}
                disabled
                helperText="NORAD ID cannot be changed"
              />

              <TextField
                fullWidth
                label="Satellite Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
                autoFocus
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleUpdate();
                  }
                }}
              />
            </>
          )}
        </div>
      </DialogContent>
      <DialogActions className="!p-4">
        <Button onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button onClick={handleUpdate} variant="contained" disabled={loading || !name.trim()}>
          Update
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditSatelliteDialog;
