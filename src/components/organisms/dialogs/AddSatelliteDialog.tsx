import {
  Alert,
  Autocomplete,
  Button,
  CircularProgress,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import satelliteService from '../../../services/satelliteService';
import type { CreateSatelliteDto } from '../../../types/service';
import { Dialog } from '../../atoms/Dialog';
import { Tabs } from '../../molecules/Tabs';

interface CatalogSatellite {
  noradId: string;
  name: string;
  tle: {
    line1: string;
    line2: string;
    epoch: Date;
  };
}

interface AddSatelliteDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const AddSatelliteDialog = ({ open, onClose, onSuccess }: AddSatelliteDialogProps) => {
  const [activeTab, setActiveTab] = useState(0);
  const [noradId, setNoradId] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [catalogResults, setCatalogResults] = useState<CatalogSatellite[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [selectedCatalogSatellite, setSelectedCatalogSatellite] = useState<CatalogSatellite | null>(
    null
  );
  const [inputValue, setInputValue] = useState('');

  const handleAdd = async () => {
    const finalNoradId = activeTab === 0 ? selectedCatalogSatellite?.noradId : noradId;
    const finalName = activeTab === 0 ? selectedCatalogSatellite?.name : name;

    if (!finalNoradId || !finalName) {
      setError('NORAD ID and satellite name are required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data: CreateSatelliteDto = {
        noradId: finalNoradId.trim(),
        name: finalName.trim(),
      };

      await satelliteService.createSatellite(data);
      onSuccess();
      handleClose();
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.error || err.message || 'Error occurred while adding satellite';
      setError(errorMsg);
      console.error('Add satellite error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCatalogSearch = async (searchValue: string) => {
    if (!searchValue.trim() || searchValue.length < 2) {
      setCatalogResults([]);
      return;
    }

    setCatalogLoading(true);
    setError(null);
    try {
      const response = await satelliteService.searchCatalog(searchValue, 20);
      setCatalogResults(response.satellites);
    } catch (err: any) {
      console.error('Catalog search error:', err);
      setError(err.response?.data?.error || 'Error searching catalog');
      setCatalogResults([]);
    } finally {
      setCatalogLoading(false);
    }
  };

  const handleClose = () => {
    setActiveTab(0);
    setNoradId('');
    setName('');
    setInputValue('');
    setCatalogResults([]);
    setSelectedCatalogSatellite(null);
    setError(null);
    onClose();
  };

  // Catalog Search Tab Content
  const CatalogSearchTab = (
    <div className="space-y-4">
      <Autocomplete
        options={catalogResults}
        loading={catalogLoading}
        getOptionLabel={(option) => `${option.name} (${option.noradId})`}
        renderInput={(params) => (
          <TextField
            {...params}
            label="Search Satellite"
            placeholder="Type satellite name or NORAD ID (e.g., ISS, Hubble, 25544)"
            InputProps={{
              ...params.InputProps,
              endAdornment: (
                <>
                  {catalogLoading ? <CircularProgress size={20} /> : null}
                  {params.InputProps.endAdornment}
                </>
              ),
            }}
          />
        )}
        onChange={(_, value) => setSelectedCatalogSatellite(value)}
        onInputChange={(_, newInputValue) => {
          setInputValue(newInputValue);
          handleCatalogSearch(newInputValue);
        }}
        value={selectedCatalogSatellite}
        inputValue={inputValue}
        filterOptions={(x) => x}
        noOptionsText={inputValue.length < 2 ? 'Type at least 2 characters' : 'No satellites found'}
        renderOption={(props, option) => (
          <li {...props} key={option.noradId}>
            <div className="flex flex-col py-1">
              <Typography variant="body2" className="!font-semibold">
                {option.name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                NORAD: {option.noradId} | Epoch: {new Date(option.tle.epoch).toLocaleDateString()}
              </Typography>
            </div>
          </li>
        )}
      />

      {selectedCatalogSatellite && (
        <div className="bg-primary-900/20 border border-primary-500/30 rounded-lg p-4">
          <Typography variant="subtitle2" className="!font-bold !text-primary-400 mb-2">
            Selected Satellite
          </Typography>
          <Typography variant="body2" className="!font-semibold">
            {selectedCatalogSatellite.name}
          </Typography>
          <Typography variant="caption" color="text.secondary" className="block">
            NORAD ID: {selectedCatalogSatellite.noradId}
          </Typography>
          <Typography variant="caption" color="text.secondary" className="block">
            Epoch: {new Date(selectedCatalogSatellite.tle.epoch).toLocaleString()}
          </Typography>
        </div>
      )}
    </div>
  );

  // Manual Entry Tab Content
  const ManualEntryTab = (
    <div className="space-y-4">
      <Alert severity="info">
        When NORAD ID is entered, TLE data will be automatically fetched from Space-Track API.
      </Alert>

      <TextField
        fullWidth
        label="NORAD ID"
        placeholder="25544"
        value={noradId}
        onChange={(e) => setNoradId(e.target.value)}
        disabled={loading}
        helperText="Example: 25544 (ISS)"
      />

      <TextField
        fullWidth
        label="Satellite Name"
        placeholder="ISS (ZARYA)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        disabled={loading}
        onKeyPress={(e) => {
          if (e.key === 'Enter') {
            handleAdd();
          }
        }}
      />

      {loading && (
        <div className="flex justify-center items-center py-4">
          <CircularProgress size={24} />
          <span className="ml-2 text-gray-400">Fetching TLE data...</span>
        </div>
      )}
    </div>
  );

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      title="Add Satellite"
      actions={
        <>
          <Button onClick={handleClose} disabled={loading || catalogLoading}>
            Cancel
          </Button>
          <Button
            onClick={handleAdd}
            variant="contained"
            disabled={
              loading ||
              catalogLoading ||
              (activeTab === 0 ? !selectedCatalogSatellite : !noradId || !name)
            }
          >
            Add
          </Button>
        </>
      }
    >
      <div className="pt-2">
        {error && (
          <Alert severity="error" className="mb-4">
            {error}
          </Alert>
        )}

        <Tabs
          tabs={[
            { label: 'Search Catalog', content: CatalogSearchTab },
            { label: 'Manual Entry', content: ManualEntryTab },
          ]}
          defaultTab={0}
          onTabChange={(index) => {
            setActiveTab(index);
            setError(null);
          }}
        />
      </div>
    </Dialog>
  );
};

export default AddSatelliteDialog;
