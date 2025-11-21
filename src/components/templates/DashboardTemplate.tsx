import { Container } from '@mui/material';
import type React from 'react';
import type { Satellite, TLE } from '../../types/satellite';
import { GlobeViewer } from '../organisms/GlobeViewer';
import { Header } from '../organisms/Header';
import { SatelliteSidebar } from '../organisms/SatelliteSidebar';

export interface DashboardTemplateProps {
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

  currentTime: Date;
  onTimeChange: (date: Date) => void;
  onResetTime: () => void;
  onSatelliteClick: (satellite: Satellite) => void;
}

export const DashboardTemplate: React.FC<DashboardTemplateProps> = ({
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
  currentTime,
  onTimeChange,
  onResetTime,
  onSatelliteClick,
}) => {
  return (
    <div className="h-screen flex flex-col bg-dark-bg overflow-hidden">
      <Header />

      <Container maxWidth={false} className="!px-4 !py-4 flex-1 flex overflow-hidden">
        <div className="flex gap-4 w-full h-full overflow-hidden">
          <SatelliteSidebar
            satellites={satellites}
            selectedSatellite={selectedSatellite}
            onSelectSatellite={onSelectSatellite}
            onAddSatellite={onAddSatellite}
            onEditSatellite={onEditSatellite}
            onDeleteSatellite={onDeleteSatellite}
            onRefreshTLE={onRefreshTLE}
            onCalculatePass={onCalculatePass}
            onNextPass={onNextPass}
            onRefreshAll={onRefreshAll}
            checkTLEFreshness={checkTLEFreshness}
            userLocation={userLocation}
          />

          <div className="flex-1 overflow-hidden">
            <GlobeViewer
              satellites={satellites}
              selectedSatellite={selectedSatellite}
              currentTime={currentTime}
              onTimeChange={onTimeChange}
              onResetTime={onResetTime}
              onSatelliteClick={onSatelliteClick}
            />
          </div>
        </div>
      </Container>
    </div>
  );
};
