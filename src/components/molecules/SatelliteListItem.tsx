import AccessTimeIcon from '@mui/icons-material/AccessTime';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import RefreshIcon from '@mui/icons-material/Refresh';
import TimelineIcon from '@mui/icons-material/Timeline';
import { ListItem, ListItemButton, ListItemText } from '@mui/material';
import type React from 'react';
import { useMemo } from 'react';
import type { Satellite } from '../../types/satellite';
import { ActionMenu, type ActionMenuItem } from '../atoms/ActionMenu';
import { Badge } from '../atoms/Badge';

export interface SatelliteListItemProps {
  satellite: Satellite;
  selected: boolean;
  onSelect: () => void;
  onEdit?: () => void;
  onDelete: () => void;
  onRefreshTLE: () => void;
  onCalculatePass: () => void;
  onNextPass?: () => void;
  tleFreshness?: {
    isStale: boolean;
    daysFromEpoch: number;
  };
  userLocation?: {
    latitude: number;
    longitude: number;
    altitude?: number;
  };
  isAdmin?: boolean;
}

export const SatelliteListItem: React.FC<SatelliteListItemProps> = ({
  satellite,
  selected,
  onSelect,
  onEdit,
  onDelete,
  onRefreshTLE,
  onCalculatePass,
  onNextPass,
  tleFreshness,
  isAdmin = false,
}) => {
  const actionItems: ActionMenuItem[] = useMemo(() => {
    const items: ActionMenuItem[] = [];

    // Next Pass - available for all users
    if (onNextPass) {
      items.push({
        label: 'Next Pass',
        icon: <AccessTimeIcon fontSize="small" />,
        onClick: onNextPass,
        variant: 'success',
      });
    }

    // Calculate Passes - available for all users
    items.push({
      label: 'All Passes',
      icon: <TimelineIcon fontSize="small" />,
      onClick: onCalculatePass,
      variant: 'success',
    });

    // Admin-only actions
    if (isAdmin) {
      items.push({
        label: 'Refresh TLE',
        icon: <RefreshIcon fontSize="small" />,
        onClick: onRefreshTLE,
        variant: 'primary',
      });

      if (onEdit) {
        items.push({
          label: 'Edit',
          icon: <EditIcon fontSize="small" />,
          onClick: onEdit,
          variant: 'default',
        });
      }

      items.push({
        label: 'Delete',
        icon: <DeleteIcon fontSize="small" />,
        onClick: onDelete,
        variant: 'danger',
        divider: true,
      });
    }

    return items;
  }, [isAdmin, onEdit, onDelete, onRefreshTLE, onCalculatePass, onNextPass]);

  return (
    <ListItem
      disablePadding
      className={`border-b border-white/5 transition-all duration-200 ${
        selected ? 'bg-green-500/10 border-l-2 border-l-green-500' : 'hover:bg-white/5'
      }`}
      secondaryAction={<ActionMenu items={actionItems} size="small" />}
    >
      <ListItemButton selected={selected} onClick={onSelect} className="!py-3">
        <ListItemText
          primary={
            <span
              className={`font-medium transition-colors ${
                selected ? 'text-white' : 'text-gray-200'
              }`}
            >
              {satellite.name}
            </span>
          }
          secondary={
            <div className="mt-1">
              <span className="text-gray-400 text-sm block">NORAD ID: {satellite.noradId}</span>
              {tleFreshness?.isStale && (
                <div className="mt-2">
                  <Badge label={`TLE ${tleFreshness.daysFromEpoch}d old`} variant="warning" />
                </div>
              )}
            </div>
          }
        />
      </ListItemButton>
    </ListItem>
  );
};
