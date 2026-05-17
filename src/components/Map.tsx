import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { Church, VisitLog } from '../types';
import { MapPin, Phone, User, ExternalLink } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Custom icons using L.divIcon
const getMarkerIcon = (isVisited: boolean) => {
  return L.divIcon({
    className: 'custom-div-icon',
    html: `<div class="church-marker ${isVisited ? 'marker-visited' : 'marker-unvisited'}">
             <div class="marker-pulse"></div>
           </div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
};

interface MapProps {
  churches: Church[];
  visitedChurches: Record<string, VisitLog>;
  selectedChurch: Church | null;
  onSelectChurch: (church: Church) => void;
}

const MapUpdater: React.FC<{ selectedChurch: Church | null }> = ({ selectedChurch }) => {
  const map = useMap();
  useEffect(() => {
    if (selectedChurch) {
      map.flyTo([selectedChurch.latitude, selectedChurch.longitude], 15, {
        animate: true,
        duration: 1.2,
      });
    }
  }, [selectedChurch, map]);

  return null;
};

export const Map: React.FC<MapProps> = ({
  churches,
  visitedChurches,
  selectedChurch,
  onSelectChurch,
}) => {
  const defaultCenter: [number, number] = [10.7769, 106.7009];

  return (
    <div className="map-wrapper glass-panel relative">
      <MapContainer center={defaultCenter} zoom={13} className="leaflet-map-container">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        <MapUpdater selectedChurch={selectedChurch} />

        {churches.map((church) => {
          const isVisited = !!visitedChurches[church.id];

          return (
            <Marker
              key={church.id}
              position={[church.latitude, church.longitude]}
              icon={getMarkerIcon(isVisited)}
              eventHandlers={{
                click: () => onSelectChurch(church),
              }}
            >
              <Popup className="custom-popup">
                <div className="popup-content">
                  <div className="popup-header">
                    <h3 className="popup-title">{church.name}</h3>
                    <span className={`status-pill ${isVisited ? 'pill-visited' : 'pill-unvisited'}`}>
                      {isVisited ? '🟢 Đã đi' : '🔴 Chưa đi'}
                    </span>
                  </div>

                  <p className="popup-address">
                    <MapPin size={14} /> {church.address}
                  </p>
                  <div className="popup-meta">
                    <p>
                      <strong>Giờ nhóm:</strong> {church.serviceTimes.join(' • ')}
                    </p>
                    {church.pastor && (
                      <p>
                        <User size={14} /> {church.pastor}
                      </p>
                    )}
                    {church.contact && (
                      <p>
                        <Phone size={14} /> {church.contact}
                      </p>
                    )}
                  </div>
                  <button className="btn btn-primary btn-full mt-2" onClick={() => onSelectChurch(church)}>
                    <span>Xem chi tiết & Check-in</span>
                    <ExternalLink size={16} />
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};
