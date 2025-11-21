import type React from 'react';
import type { Satellite } from '../../types/satellite';
import { Card } from '../molecules/Card';
import { TimeControl } from '../molecules/TimeControl';
import Globe3D from './Globe3D';

export interface GlobeViewerProps {
  satellites: Satellite[];
  selectedSatellite: Satellite | null;
  currentTime: Date;
  onTimeChange: (date: Date) => void;
  onResetTime: () => void;
  onSatelliteClick: (satellite: Satellite) => void;
}

export const GlobeViewer: React.FC<GlobeViewerProps> = ({
  satellites,
  selectedSatellite,
  currentTime,
  onTimeChange,
  onResetTime,
  onSatelliteClick,
}) => {
  return (
    <Card
      title="3D Earth View"
      action={
        <TimeControl currentTime={currentTime} onTimeChange={onTimeChange} onReset={onResetTime} />
      }
      className="flex flex-col h-full overflow-hidden"
    >
      <div className="w-full h-full flex-1">
        <Globe3D
          satellites={satellites}
          selectedSatellite={selectedSatellite}
          currentTime={currentTime}
          onSatelliteClick={onSatelliteClick}
        />
      </div>
    </Card>
  );
};
