import React, { useState, useEffect, useRef } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { MOCK_STATS_REGION, MOCK_PLACETTES_DATA, MOCK_VEILLE_DATA } from '../constants';
import { Filter, Download, Layers, Compass, LocateFixed, Plus, Minus, BarChart as BarChartIcon } from 'lucide-react';
import * as L from 'leaflet';

const Dashboard: React.FC = () => {
  const [mapLayer, setMapLayer] = useState<'google-sat' | 'esri-sat' | 'esri-terrain'>('google-sat');
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  // Initialisation de la carte Leaflet
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Nettoyage si existe déjà
    if (mapRef.current) {
      mapRef.current.remove();
    }

    // Création de la carte (Centrée sur le Maroc)
    const map = L.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: false
    }).setView([33.0, -6.0], 6);

    mapRef.current = map;

    // Ajout d'un contrôle d'échelle
    L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(map);

    // Custom Icons
    const createIcon = (color: string) => L.divIcon({
        className: 'custom-marker',
        html: `<div style="
            background-color: ${color};
            width: 14px;
            height: 14px;
            border-radius: 50%;
            border: 2px solid white;
            box-shadow: 0 2px 5px rgba(0,0,0,0.5);
        "></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7]
    });

    // Ajout des points fictifs pour la démo (Placettes et Veille)
    const allPoints: any[] = [
        ...MOCK_PLACETTES_DATA.map(p => ({ ...p, type: 'placette', color: p.status === 3 ? '#ef4444' : '#10b981' })),
        ...MOCK_VEILLE_DATA.map(p => ({ ...p, type: 'veille', color: '#f59e0b' }))
    ];

    allPoints.forEach(point => {
        if (point.lat && point.lng) {
            L.marker([point.lat, point.lng], { icon: createIcon(point.color) })
             .addTo(map)
             .bindPopup(`
                <div class="font-sans p-2">
                    <h3 class="font-bold text-sm mb-1">${point.type === 'placette' ? 'Placette ' + point.num : point.numero}</h3>
                    <p class="text-xs text-gray-600">${point.foret || point.commune}</p>
                    <div class="mt-2 text-xs font-semibold" style="color:${point.color}">
                        ${point.type === 'placette' ? (point.status === 3 ? 'Mortalité' : 'Sain') : point.nature}
                    </div>
                </div>
             `);
        }
    });

    return () => {
        if (mapRef.current) {
            mapRef.current.remove();
            mapRef.current = null;
        }
    };
  }, []);

  // Gestion du changement de fond de carte
  useEffect(() => {
    if (!mapRef.current) return;

    // Supprimer les couches existantes
    mapRef.current.eachLayer((layer) => {
        if (layer instanceof L.TileLayer) {
            mapRef.current?.removeLayer(layer);
        }
    });

    let tileUrl = '';
    let attribution = '';

    switch (mapLayer) {
        case 'google-sat':
            // Google Satellite Hybrid (Satellite + Labels)
            tileUrl = 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}';
            attribution = '&copy; Google Maps';
            break;
        case 'esri-sat':
            tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
            attribution = 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community';
            break;
        case 'esri-terrain':
            tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}';
            attribution = 'Tiles &copy; Esri';
            break;
    }

    L.tileLayer(tileUrl, {
        maxZoom: 20,
        attribution: attribution
    }).addTo(mapRef.current);

  }, [mapLayer]);

  return (
    <div className="space-y-8 animate-fade-in pb-8">
      {/* Top Controls */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 flex flex-wrap justify-between items-center gap-4 sticky top-0 z-30">
        <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Tableau de Bord Analytique</h2>
            <p className="text-slate-500 font-medium mt-1 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              État sanitaire des forêts - Campagne 2025
            </p>
        </div>
        <div className="flex gap-3">
             <div className="relative group">
                <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-700 font-bold text-sm hover:border-emerald-400 hover:text-emerald-700 transition-all shadow-sm hover:shadow-md">
                    <Filter size={18} strokeWidth={2.5} /> Filtres
                </button>
             </div>
             <button className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-300 hover:shadow-slate-400 transform hover:-translate-y-0.5">
                <Download size={18} strokeWidth={2.5} /> Exporter
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 min-h-[600px]">
        
        {/* Chart Section */}
        <div className="bg-white rounded-[24px] p-8 shadow-xl border border-slate-100 flex flex-col relative overflow-hidden group hover:shadow-2xl transition-shadow duration-500">
           <div className="flex justify-between items-center mb-8">
                <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-3">
                    <div className="p-2.5 bg-blue-100 rounded-xl text-blue-700">
                      <BarChartIcon size={22} />
                    </div>
                    Mortalité par Région (ha)
                </h3>
           </div>
           <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                data={MOCK_STATS_REGION}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 60, bottom: 5 }}
                >
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" />
                <XAxis type="number" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tick={{fontWeight: 700, fill: '#475569'}} />
                <YAxis dataKey="name" type="category" stroke="#475569" fontSize={13} tickLine={false} axisLine={false} width={110} tick={{fontWeight: 700, fill: '#1e293b'}} />
                <Tooltip 
                    cursor={{fill: '#f1f5f9', opacity: 0.8}}
                    contentStyle={{ 
                        borderRadius: '12px', 
                        border: '1px solid #e2e8f0', 
                        boxShadow: '0 10px 30px -5px rgba(0,0,0,0.15)',
                        padding: '12px 16px',
                        backgroundColor: '#ffffff',
                        color: '#0f172a',
                        fontWeight: '600'
                    }}
                />
                <Legend wrapperStyle={{ paddingTop: '24px' }} iconType="circle" />
                <Bar dataKey="value1" name="Dégâts légers" stackId="a" fill="#3b82f6" radius={[0, 0, 0, 0]} barSize={32} />
                <Bar dataKey="value2" name="Dégâts sévères" stackId="a" fill="#f43f5e" radius={[0, 6, 6, 0]} barSize={32} />
                </BarChart>
            </ResponsiveContainer>
           </div>
        </div>

        {/* Real Interactive Map Section */}
        <div className="flex flex-col h-full relative z-0">
            {/* Map Container */}
            <div className="flex-1 rounded-[24px] shadow-2xl border-4 border-white relative overflow-hidden isolate">
                
                {/* Leaflet Map Host */}
                <div ref={mapContainerRef} className="absolute inset-0 w-full h-full z-0 bg-slate-100"></div>

                {/* --- UI Controls --- */}
                
                {/* BASMAP SWITCHER */}
                <div className="absolute top-4 right-4 z-[400] bg-white rounded-lg shadow-2xl border border-slate-200 w-44 overflow-hidden">
                    <div className="bg-slate-50 px-3 py-2 border-b border-slate-100">
                        <h3 className="text-xs font-black text-slate-900 uppercase tracking-wide">Fonds de carte</h3>
                    </div>
                    <div className="p-2 flex flex-col gap-1">
                        {[
                            { id: 'google-sat', label: 'Google Satellite' },
                            { id: 'esri-sat', label: 'ESRI Satellite' },
                            { id: 'esri-terrain', label: 'ESRI Terrain' }
                        ].map((layer) => (
                            <label key={layer.id} className="flex items-center gap-2.5 px-2 py-1.5 rounded hover:bg-slate-50 cursor-pointer group transition-colors">
                                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${mapLayer === layer.id ? 'border-blue-600' : 'border-slate-300 group-hover:border-slate-400'}`}>
                                    {mapLayer === layer.id && <div className="w-2 h-2 bg-blue-600 rounded-full"></div>}
                                </div>
                                <input 
                                    type="radio" 
                                    name="basemap" 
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

                {/* Legend Pill */}
                <div className="absolute top-4 left-4 z-[400] bg-white pl-3 pr-5 py-2.5 rounded-full shadow-xl border border-slate-200 flex items-center gap-3">
                    <div className="bg-slate-800 p-1.5 rounded-full text-white">
                        <Layers size={16} />
                    </div>
                    <div className="flex gap-4 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                        <div className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]"></span>
                            Mortalité
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                            Sain
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                            Veille
                        </div>
                    </div>
                </div>
                
            </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;