import { Box, Typography } from '@mui/material';
import { OrbitControls, Stars } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Satellite } from '../../types/satellite';
import { calculateSatellitePosition } from '../../utils/satelliteCalculations';

interface Globe3DProps {
  satellites: Satellite[];
  selectedSatellite: Satellite | null;
  currentTime: Date;
  onSatelliteClick?: (satellite: Satellite) => void;
}

interface SatellitePositionDisplay {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  altitude: number;
}

function latLonToVector3(lat: number, lon: number, altitude: number, radius: number = 1) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);

  const x = -(radius + altitude / 6371) * Math.sin(phi) * Math.cos(theta);
  const y = (radius + altitude / 6371) * Math.cos(phi);
  const z = (radius + altitude / 6371) * Math.sin(phi) * Math.sin(theta);

  return [x, y, z];
}

function Earth() {
  const earthRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    if (earthRef.current) {
      const interval = setInterval(() => {
        if (earthRef.current) {
          earthRef.current.rotation.y += 0.0002;
        }
      }, 16);
      return () => clearInterval(interval);
    }
  }, []);

  return (
    <mesh ref={earthRef}>
      <sphereGeometry args={[1, 64, 64]} />
      <meshPhongMaterial color="#1e3a5f" emissive="#0a1929" specular="#4a90e2" shininess={10} />

      <lineSegments>
        <edgesGeometry args={[new THREE.SphereGeometry(1.001, 32, 32)]} />
        <lineBasicMaterial color="#2196f3" transparent opacity={0.2} />
      </lineSegments>
    </mesh>
  );
}

function SatelliteMarker({
  position,
  isSelected,
  onClick,
}: {
  position: [number, number, number];
  name: string;
  isSelected: boolean;
  onClick: () => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    if (meshRef.current && isSelected) {
      const interval = setInterval(() => {
        if (meshRef.current) {
          meshRef.current.scale.setScalar(Math.sin(Date.now() * 0.003) * 0.3 + 1.2);
        }
      }, 16);
      return () => clearInterval(interval);
    }
  }, [isSelected]);

  return (
    <group position={position}>
      {/* biome-ignore lint: mesh needs onClick for interaction */}
      <mesh ref={meshRef} onClick={onClick}>
        <sphereGeometry args={[isSelected ? 0.03 : 0.02, 16, 16]} />
        <meshBasicMaterial color={isSelected ? '#f43f5e' : '#06b6d4'} />
      </mesh>

      <mesh>
        <sphereGeometry args={[isSelected ? 0.05 : 0.03, 16, 16]} />
        <meshBasicMaterial color={isSelected ? '#f43f5e' : '#06b6d4'} transparent opacity={0.2} />
      </mesh>
    </group>
  );
}

const Globe3D = ({
  satellites,
  selectedSatellite,
  currentTime,
  onSatelliteClick,
}: Globe3DProps) => {
  const [satellitePositions, setSatellitePositions] = useState<SatellitePositionDisplay[]>([]);

  useEffect(() => {
    if (satellites.length === 0) {
      setSatellitePositions([]);
      return;
    }

    const positions = satellites
      .map((satellite) => {
        if (!satellite.tle) return null;

        const position = calculateSatellitePosition(satellite.tle, currentTime);
        if (!position) return null;

        return {
          id: satellite.id,
          name: satellite.name,
          latitude: position.latitude,
          longitude: position.longitude,
          altitude: position.altitude,
        };
      })
      .filter((pos): pos is SatellitePositionDisplay => pos !== null);

    setSatellitePositions(positions);
  }, [satellites, currentTime]);

  return (
    <Box
      className="relative w-full h-full bg-gradient-to-b from-gray-900 to-black"
      sx={{ minHeight: '500px' }}
    >
      <Canvas
        camera={{ position: [0, 0, 3], fov: 45 }}
        style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(180deg, #000814 0%, #001d3d 100%)',
        }}
      >
        <ambientLight intensity={0.3} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#4a90e2" />

        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

        <Earth />

        {satellitePositions.map((pos) => {
          const position = latLonToVector3(pos.latitude, pos.longitude, pos.altitude);
          const isSelected = selectedSatellite?.id === pos.id;
          const satellite = satellites.find((s) => s.id === pos.id);

          if (!satellite) return null;

          return (
            <SatelliteMarker
              key={pos.id}
              position={position as [number, number, number]}
              name={pos.name}
              isSelected={isSelected}
              onClick={() => onSatelliteClick?.(satellite)}
            />
          );
        })}

        <OrbitControls
          enableZoom={true}
          enablePan={false}
          minDistance={1.5}
          maxDistance={5}
          autoRotate={false}
        />
      </Canvas>

      <Box className="absolute bottom-4 left-4 bg-black/80 backdrop-blur-sm p-4 rounded-xl border border-primary-500/30 shadow-2xl">
        <Typography variant="caption" className="!text-gray-400 block uppercase tracking-wide">
          Active Satellites: {satellitePositions.length}
        </Typography>
        {selectedSatellite && satellitePositions.find((p) => p.id === selectedSatellite.id) && (
          <>
            <Typography variant="h6" className="!text-primary-400 !font-bold mb-2">
              {selectedSatellite.name}
            </Typography>
            <Box className="space-y-1">
              <div className="flex justify-between gap-4">
                <Typography variant="caption" className="!text-gray-500">
                  Latitude:
                </Typography>
                <Typography variant="caption" className="!text-white !font-mono">
                  {satellitePositions
                    .find((p) => p.id === selectedSatellite.id)
                    ?.latitude.toFixed(4)}
                  °
                </Typography>
              </div>
              <div className="flex justify-between gap-4">
                <Typography variant="caption" className="!text-gray-500">
                  Longitude:
                </Typography>
                <Typography variant="caption" className="!text-white !font-mono">
                  {satellitePositions
                    .find((p) => p.id === selectedSatellite.id)
                    ?.longitude.toFixed(4)}
                  °
                </Typography>
              </div>
              <div className="flex justify-between gap-4">
                <Typography variant="caption" className="!text-gray-500">
                  Altitude:
                </Typography>
                <Typography variant="caption" className="!text-green-400 !font-mono !font-bold">
                  {satellitePositions
                    .find((p) => p.id === selectedSatellite.id)
                    ?.altitude.toFixed(2)}{' '}
                  km
                </Typography>
              </div>
            </Box>
          </>
        )}
      </Box>

      <Box className="absolute top-4 right-4 bg-black/80 backdrop-blur-sm px-4 py-2 rounded-xl border border-primary-500/30 shadow-2xl">
        <Typography variant="caption" className="!text-primary-300 !font-mono !font-semibold">
          🕐{' '}
          {currentTime.toLocaleString('en-US', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })}
        </Typography>
      </Box>
    </Box>
  );
};

export default Globe3D;
