import React, { useState, useEffect, useRef } from 'react';
import { ZoomIn, ZoomOut, Info, Layers, Eye, EyeOff } from 'lucide-react';
import * as L from 'leaflet';

interface MapVisualizationProps {
  data: any[];
  type: 'placette' | 'veille' | 'traitement';
}

// Définition approximative des Zones Lambert pour la visualisation
const LAMBERT_ZONES = [
  { 
    id: 'Z1', 
    label: 'Zone I (Sud)', 
    color: '#eab308', // Yellow
    // Rectangle approximatif couvrant le sud
    bounds: [
      [27.5, -13.0], [27.5, -3.0], [29.5, -3.0], [29.5, -13.0]
    ] 
  },
  { 
    id: 'Z2', 
    label: 'Zone II (Centre-Sud)', 
    color: '#f97316', // Orange
    // Marrakech / Agadir nord
    bounds: [
      [29.5, -12.0], [29.5, -4.0], [32.0, -4.0], [32.0, -12.0]
    ] 
  },
  { 
    id: 'Z3', 
    label: 'Zone III (Centre-Nord)', 
    color: '#22c55e', // Green
    // Rabat / Fes / Meknes / Casa
    bounds: [
      [32.0, -9.0], [32.0, -1.0], [34.5, -1.0], [34.5, -9.0]
    ] 
  },
  { 
    id: 'Z4', 
    label: 'Zone IV (Nord)', 
    color: '#3b82f6', // Blue
    // Tanger / Tetouan / Rif
    bounds: [
      [34.5, -7.0], [34.5, -1.0], [36.2, -1.0], [36.2, -7.0]
    ] 
  }
];

const MapVisualization: React.FC<MapVisualizationProps> = ({ data, type }) => {
  const [mapLayer, setMapLayer] = useState<'google-sat' | 'esri-sat' | 'esri-terrain'>('google-sat');
  const [activeZones, setActiveZones] = useState<string[]>([]);
  
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);
  const zonesLayerRef = useRef<L.LayerGroup | null>(null);

  const getMarkerColor = (item: any) => {
    if (type === 'veille') return '#f43f5e'; // Rouge
    if (type === 'traitement') return '#eab308'; // Jaune
    
    if (item.defol && parseInt(item.defol) > 25) return '#f97316'; // Orange
    if (item.status === 3) return '#ef4444'; // Rouge
    return '#10b981'; // Vert
  };

  // Initialisation carte
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapRef.current) mapRef.current.remove();

    // Centrage sur le Maroc par défaut
    const map = L.map(mapContainerRef.current, {
        zoomControl: false
    }).setView([33.0, -6.0], 6);

    mapRef.current = map;
    
    // Layer groups
    zonesLayerRef.current = L.layerGroup().addTo(map);
    markersRef.current = L.layerGroup().addTo(map);

    return () => {
        if (mapRef.current) {
            mapRef.current.remove();
            mapRef.current = null;
        }
    };
  }, []);

  // Gestion des fonds de carte
  useEffect(() => {
    if (!mapRef.current) return;

    mapRef.current.eachLayer((layer) => {
        if (layer instanceof L.TileLayer) mapRef.current?.removeLayer(layer);
    });

    let tileUrl = '';
    switch (mapLayer) {
        case 'google-sat':
            tileUrl = 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}';
            break;
        case 'esri-sat':
            tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
            break;
        case 'esri-terrain':
            tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}';
            break;
    }

    L.tileLayer(tileUrl, { maxZoom: 20 }).addTo(mapRef.current);
  }, [mapLayer]);

  // Gestion des Zones Lambert (Polygones)
  useEffect(() => {
    if (!zonesLayerRef.current) return;

    zonesLayerRef.current.clearLayers();

    LAMBERT_ZONES.forEach((zone) => {
      if (activeZones.includes(zone.id)) {
        const polygon = L.polygon(zone.bounds as L.LatLngExpression[], {
          color: zone.color,
          weight: 2,
          fillColor: zone.color,
          fillOpacity: 0.15,
          dashArray: '5, 10'
        });

        polygon.bindTooltip(zone.label, {
          permanent: true,
          direction: 'center',
          className: 'bg-white/80 backdrop-blur px-2 py-1 rounded border border-slate-200 text-xs font-bold text-slate-800 shadow-sm'
        });

        zonesLayerRef.current?.addLayer(polygon);
      }
    });
  }, [activeZones]);

  // Affichage des marqueurs de données
  useEffect(() => {
    if (!mapRef.current || !markersRef.current) return;

    markersRef.current.clearLayers();

    const bounds = L.latLngBounds([]);

    data.forEach((point) => {
        // Utilisation des vraies coordonnées Lat/Lng
        if (point.lat && point.lng) {
            const color = getMarkerColor(point);
            
            const icon = L.divIcon({
                className: 'custom-marker',
                html: `<div style="
                    background-color: ${color};
                    width: 16px;
                    height: 16px;
                    border-radius: 50%;
                    border: 3px solid white;
                    box-shadow: 0 3px 8px rgba(0,0,0,0.4);
                "></div>`,
                iconSize: [16, 16],
                iconAnchor: [8, 8]
            });

            const marker = L.marker([point.lat, point.lng], { icon })
                .bindPopup(`
                    <div class="p-3 min-w-[200px]">
                        <h4 class="font-bold text-slate-900 text-sm mb-1">
                            ${type === 'placette' ? `Placette ${point.num}` : point.numero || point.num}
                        </h4>
                        <p class="text-xs text-slate-500 font-medium mb-2">${point.foret || point.commune}</p>
                        
                        <div class="flex gap-2 text-xs border-t pt-2 mt-2 border-slate-100">
                             ${type === 'placette' ? `
                                <div class="flex-1">
                                    <span class="block text-[10px] text-slate-400 uppercase">Zone</span>
                                    <span class="font-mono">${point.zone || '-'}</span>
                                </div>
                                <div class="flex-1">
                                    <span class="block text-[10px] text-slate-400 uppercase">Status</span>
                                    <span class="font-bold" style="color:${color}">${point.status === 1 ? 'SAIN' : 'ALERTE'}</span>
                                </div>
                             ` : `
                                <div class="flex-1">
                                    <span class="block text-[10px] text-slate-400 uppercase">Nature</span>
                                    <span class="font-bold text-slate-700">${point.nature}</span>
                                </div>
                             `}
                        </div>
                    </div>
                `);

            markersRef.current?.addLayer(marker);
            bounds.extend([point.lat, point.lng]);
        }
    });

    // Only fit bounds if we haven't manually selected zones (to avoid jumping around if user is exploring zones)
    if (data.length > 0 && bounds.isValid() && activeZones.length === 0) {
        mapRef.current.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [data, type]); // Removed activeZones from deps here to prevent zoom reset when toggling zones

  const toggleZone = (id: string) => {
    if (activeZones.includes(id)) {
      setActiveZones(activeZones.filter(z => z !== id));
    } else {
      setActiveZones([...activeZones, id]);
    }
  };

  return (
    <div className="h-full flex flex-col rounded-[24px] overflow-hidden relative animate-fade-in shadow-2xl border-4 border-white bg-slate-100">
      
      {/* Map Container */}
      <div ref={mapContainerRef} className="absolute inset-0 z-0" />

      {/* Right Top Controls (Base Map & Zones) */}
      <div className="absolute top-4 right-4 z-[400] flex flex-col gap-3">
        
        {/* Base Map Switcher */}
        <div className="bg-white rounded-lg shadow-xl border border-slate-200 w-48 overflow-hidden">
              <div className="bg-slate-50 px-3 py-2 border-b border-slate-100">
                  <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-wider">Fonds de carte</h3>
              </div>
              <div className="p-2 flex flex-col gap-1">
                  {[
                      { id: 'google-sat', label: 'Google Satellite' },
                      { id: 'esri-sat', label: 'ESRI Satellite' },
                      { id: 'esri-terrain', label: 'ESRI Terrain' }
                  ].map((layer) => (
                      <label key={layer.id} className="flex items-center gap-2.5 px-2 py-1.5 rounded hover:bg-slate-50 cursor-pointer group transition-colors">
                          <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${mapLayer === layer.id ? 'border-blue-600' : 'border-slate-300 group-hover:border-slate-400'}`}>
                              {mapLayer === layer.id && <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>}
                          </div>
                          <input 
                              type="radio" 
                              name="basemap_vis" 
                              className="hidden"
                              checked={mapLayer === layer.id}
                              onChange={() => setMapLayer(layer.id as any)} 
                          />
                          <span className={`text-xs font-medium ${mapLayer === layer.id ? 'text-slate-900 font-bold' : 'text-slate-600'}`}>
                              {layer.label}
                          </span>
                      </label>
                  ))}
              </div>
        </div>

        {/* Lambert Zones Toggles */}
        <div className="bg-white rounded-lg shadow-xl border border-slate-200 w-48 overflow-hidden">
            <div className="bg-slate-50 px-3 py-2 border-b border-slate-100 flex justify-between items-center">
                <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-wider">Découpage Lambert</h3>
                <Layers size={12} className="text-slate-400" />
            </div>
            <div className="p-2 flex flex-col gap-1">
                {LAMBERT_ZONES.map((zone) => {
                  const isActive = activeZones.includes(zone.id);
                  return (
                    <div 
                      key={zone.id} 
                      onClick={() => toggleZone(zone.id)}
                      className={`flex items-center justify-between px-2 py-1.5 rounded cursor-pointer transition-colors ${isActive ? 'bg-slate-50' : 'hover:bg-slate-50'}`}
                    >
                        <div className="flex items-center gap-2.5">
                           <div 
                              className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors ${isActive ? 'border-transparent' : 'border-slate-300'}`}
                              style={{ backgroundColor: isActive ? zone.color : 'transparent' }}
                           >
                              {isActive && <Eye size={10} className="text-white" />}
                           </div>
                           <span className={`text-xs font-medium ${isActive ? 'text-slate-900 font-bold' : 'text-slate-600'}`}>
                              {zone.label}
                           </span>
                        </div>
                    </div>
                  );
                })}
            </div>
        </div>

      </div>

      {/* Left Controls (Legend) */}
      <div className="absolute top-4 left-4 z-[400] pointer-events-none flex flex-col gap-2">
         <div className="bg-white/95 backdrop-blur p-3 rounded-xl shadow-lg border border-slate-200 pointer-events-auto min-w-[160px]">
            <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-wider mb-2 border-b border-slate-100 pb-1">Légende</h4>
            <div className="space-y-2">
                 {type === 'placette' && (
                    <>
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-700"><div className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm border border-white"></div> Sain</div>
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-700"><div className="w-3 h-3 rounded-full bg-orange-500 shadow-sm border border-white"></div> Dépérissant</div>
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-700"><div className="w-3 h-3 rounded-full bg-red-500 shadow-sm border border-white"></div> Mortalité</div>
                    </>
                )}
                {type === 'veille' && (
                     <div className="flex items-center gap-2 text-xs font-bold text-slate-700"><div className="w-3 h-3 rounded-full bg-rose-500 shadow-sm border border-white"></div> Alerte Signalée</div>
                )}
                {type === 'traitement' && (
                     <div className="flex items-center gap-2 text-xs font-bold text-slate-700"><div className="w-3 h-3 rounded-full bg-yellow-500 shadow-sm border border-white"></div> Zone Traitée</div>
                )}
            </div>
         </div>
      </div>

      {/* Zoom Controls */}
      <div className="absolute bottom-6 right-6 z-[400] flex flex-col gap-2">
         <button onClick={() => mapRef.current?.zoomIn()} className="p-2 bg-white rounded-lg shadow-lg text-slate-700 hover:bg-slate-50 border border-slate-200">
            <ZoomIn size={20} />
         </button>
         <button onClick={() => mapRef.current?.zoomOut()} className="p-2 bg-white rounded-lg shadow-lg text-slate-700 hover:bg-slate-50 border border-slate-200">
            <ZoomOut size={20} />
         </button>
      </div>

    </div>
  );
};

export default MapVisualization;