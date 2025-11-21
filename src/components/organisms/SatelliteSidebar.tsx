import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { List, Typography } from '@mui/material';
import type React from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/auth';
import type { Satellite, TLE } from '../../types/satellite';
import { Button } from '../atoms/Button';
import { IconButton } from '../atoms/IconButton';
import { Card } from '../molecules/Card';
import { SatelliteListItem } from '../molecules/SatelliteListItem';

export interface SatelliteSidebarProps {
  satellites: Satellite[];
  selectedSatellite: Satellite | null;
  onSelectSatellite: (satellite: Satellite) => void;
  onAddSatellite: () => void;
  onEditSatellite?: (satellite: Satellite) => void;
  onDeleteSatellite: (id: string) => void;
  onRefreshTLE: (id: string) => void;
  onCalculatePass: (satellite: Satellite) => void;
  onNextPass?: (satellite: Satellite) => void;
  onRefreshAll: () => void;
  checkTLEFreshness: (tle: TLE) => { isStale: boolean; daysFromEpoch: number };
  userLocation?: {
    latitude: number;
    longitude: number;
    altitude?: number;
  };
}

export const SatelliteSidebar: React.FC<SatelliteSidebarProps> = ({
  satellites,
  selectedSatellite,
  onSelectSatellite,
  onAddSatellite,
  onEditSatellite,
  onDeleteSatellite,
  onRefreshTLE,
  onCalculatePass,
  onNextPass,
  onRefreshAll,
  checkTLEFreshness,
  userLocation,
}) => {
  const { user } = useAuth();
  const isAdmin = user?.role === UserRole.ADMIN;

  return (
    <div className="w-96 h-full flex flex-col">
      <Card
        title="Satellites"
        action={
          isAdmin && (
            <div className="flex h-full gap-2">
              <IconButton icon={<RefreshIcon />} onClick={onRefreshAll} tooltip="Refresh All" />
              <Button variant="primary" onClick={onAddSatellite} size="small">
                <AddIcon className="mr-1" fontSize="small" />
                Add
              </Button>
            </div>
          )
        }
        noPadding
        className="flex flex-col h-full overflow-hidden"
      >
        {satellites.length === 0 ? (
          <div className="p-8 text-center">
            <Typography className="!text-gray-400 mb-4">No satellites added yet.</Typography>
          </div>
        ) : (
          <List className="p-0 flex-1 overflow-y-auto scrollbar-thin">
            {satellites.map((satellite) => {
              const tleFreshness = satellite.tle ? checkTLEFreshness(satellite.tle) : undefined;
              return (
                <SatelliteListItem
                  key={satellite.id}
                  satellite={satellite}
                  selected={selectedSatellite?.id === satellite.id}
                  onSelect={() => onSelectSatellite(satellite)}
                  onEdit={isAdmin && onEditSatellite ? () => onEditSatellite(satellite) : undefined}
                  onDelete={() => onDeleteSatellite(satellite.id)}
                  onRefreshTLE={() => onRefreshTLE(satellite.id)}
                  onCalculatePass={() => onCalculatePass(satellite)}
                  onNextPass={onNextPass ? () => onNextPass(satellite) : undefined}
                  tleFreshness={tleFreshness}
                  userLocation={userLocation}
                  isAdmin={isAdmin}
                />
              );
            })}
          </List>
        )}
      </Card>
    </div>
  );
};
