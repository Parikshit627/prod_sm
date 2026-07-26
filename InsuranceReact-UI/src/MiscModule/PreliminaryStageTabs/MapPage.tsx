import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Expand, Minimize, Navigation, Camera, Download, FileText, Copy, RotateCcw, Map as MapIcon, Satellite, Layers, Check, Code2, ArrowRight, CircleDot, ChevronDown, ChevronUp, Lock, Edit, Save, X } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Slider } from '../../components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../../components/ui/collapsible';
import { toast } from 'sonner@2.0.3';
import html2canvas from 'html2canvas';
import { A4ReportPreview } from '../other/A4ReportPreview';

const DEFAULT_COORDS = { lat: 29.263429, lng: 77.195480 };
const MIN_ZOOM = 3;
const MAX_ZOOM = 19;

type BaseLayer = 'osm' | 'esri' | 'googleRoad' | 'googleSat';

interface LocationHistoryItem {
  lat: number;
  lng: number;
  time: string;
}

declare const L: any;

interface MapPageProps {
  onClose: () => void;
}

const MapPage: React.FC<MapPageProps> = ({ onClose }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const currentLayerRef = useRef<any>(null);

  // State management
  const [lat, setLat] = useState(DEFAULT_COORDS.lat);
  const [lng, setLng] = useState(DEFAULT_COORDS.lng);
  const [zoom, setZoom] = useState(16);
  const [baseLayer, setBaseLayer] = useState<BaseLayer>('osm');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [snapshot, setSnapshot] = useState<string | null>(null);
  const [captureStatus, setCaptureStatus] = useState<'idle' | 'capturing' | 'captured' | 'error'>('idle');
  const [captureTime, setCaptureTime] = useState<string>('-');
  const [captureDimensions, setCaptureDimensions] = useState<string>('-');

  const [coordsLocked, setCoordsLocked] = useState(false);
  const [locationHistory, setLocationHistory] = useState<LocationHistoryItem[]>([]);
  const [lastUpdate, setLastUpdate] = useState<string>('-');
  const [mapReady, setMapReady] = useState(false);
  const [showA4Preview, setShowA4Preview] = useState(false);
  const [showCodeSnippet, setShowCodeSnippet] = useState(false);
  const [showCaptureGuide, setShowCaptureGuide] = useState(false);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const loadLeaflet = async () => {
      // Check if Leaflet CSS is already loaded
      if (!document.querySelector('link[href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      // Check if Leaflet JS is already loaded
      if (!(window as any).L) {
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.onload = initMap;
        document.body.appendChild(script);
      } else {
        initMap();
      }
    };

    const initMap = () => {
      if (typeof window !== 'undefined' && (window as any).L && mapRef.current) {
        const L = (window as any).L;

        // Prevent re-initialization
        if (mapInstanceRef.current) return;

        const map = L.map(mapRef.current, {
          zoomControl: true,
          attributionControl: true,
          minZoom: MIN_ZOOM,
          maxZoom: MAX_ZOOM,
          preferCanvas: true,
          renderer: L.canvas(),
        }).setView([DEFAULT_COORDS.lat, DEFAULT_COORDS.lng], 16);

        mapInstanceRef.current = map;
        map.attributionControl.setPrefix('');

        const osmLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: 'SURVEYMASTER | Leaflet | © OpenStreetMap',
          crossOrigin: true,
          maxZoom: 19,
          keepBuffer: 2,
        }).addTo(map);

        currentLayerRef.current = osmLayer;

        const customIcon = L.divIcon({
          html: `<div style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); width: 32px; height: 32px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); box-shadow: 0 3px 10px rgba(37, 99, 235, 0.4); border: 3px solid white;"></div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 32],
          popupAnchor: [0, -32],
          className: 'custom-marker',
        });

        const marker = L.marker([DEFAULT_COORDS.lat, DEFAULT_COORDS.lng], {
          draggable: true,
          icon: customIcon,
        }).addTo(map);

        marker.bindPopup(`
          <div style="min-width: 200px; font-family: system-ui, -apple-system, sans-serif;">
            <h4 style="margin: 0 0 12px 0; font-weight: 600; font-size: 15px; color: #1e293b;">Property Location</h4>
            <div style="margin-bottom: 8px; font-size: 13px; color: #475569;"><strong style="color: #334155;">Latitude:</strong> ${DEFAULT_COORDS.lat.toFixed(6)}</div>
            <div style="margin-bottom: 8px; font-size: 13px; color: #475569;"><strong style="color: #334155;">Longitude:</strong> ${DEFAULT_COORDS.lng.toFixed(6)}</div>
            <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b;">
              ${new Date().toLocaleString()}
            </div>
          </div>
        `);

        markerRef.current = marker;

        marker.on('dragend', function () {
          const position = marker.getLatLng();
          if (!coordsLocked) {
            setLat(position.lat);
            setLng(position.lng);
            updateTime();
            addToHistory(position.lat, position.lng);
            updateMarkerPopup(position.lat, position.lng);
          } else {
            setTimeout(() => {
              marker.setLatLng([lat, lng]);
            }, 0);
            toast.warning('Coordinates are locked. Click Edit to modify.');
          }
        });

        map.on('zoomend', () => {
          setZoom(map.getZoom());
          updateTime();
        });

        map.on('moveend', () => {
          updateTime();
        });

        setMapReady(true);
        updateTime();
        addToHistory(DEFAULT_COORDS.lat, DEFAULT_COORDS.lng);
      }
    };

    loadLeaflet();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (mapInstanceRef.current && markerRef.current) {
      mapInstanceRef.current.setView([lat, lng], zoom, { animate: true, duration: 0.5 });
      markerRef.current.setLatLng([lat, lng]);

      if (coordsLocked) {
        markerRef.current.dragging.disable();
      } else {
        markerRef.current.dragging.enable();
      }
    }
  }, [lat, lng, zoom, coordsLocked]);

  useEffect(() => {
    if (!mapInstanceRef.current || !mapReady) return;

    const L = (window as any).L;
    if (!L) return;

    if (currentLayerRef.current) {
      mapInstanceRef.current.removeLayer(currentLayerRef.current);
    }

    let newLayer;
    let layerName = '';

    switch (baseLayer) {
      case 'osm':
        newLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: 'SURVEYMASTER | Leaflet | © OpenStreetMap',
          crossOrigin: true,
          maxZoom: 19,
          keepBuffer: 2,
        });
        layerName = 'OpenStreetMap';
        break;
      case 'esri':
        newLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
          attribution: 'SURVEYMASTER | Leaflet | © Esri',
          crossOrigin: true,
          maxZoom: 19,
          keepBuffer: 2,
        });
        layerName = 'ESRI Satellite';
        break;
      case 'googleRoad':
        newLayer = L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
          attribution: 'SURVEYMASTER | Leaflet | © Google',
          maxZoom: 20,
          keepBuffer: 2,
        });
        layerName = 'Google Roads';
        break;
      case 'googleSat':
        newLayer = L.tileLayer('https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', {
          attribution: 'SURVEYMASTER | Leaflet | © Google',
          maxZoom: 20,
          keepBuffer: 2,
        });
        layerName = 'Google Satellite';
        break;
    }

    if (newLayer) {
      newLayer.addTo(mapInstanceRef.current);
      currentLayerRef.current = newLayer;
      toast.success(`Switched to ${layerName}`);
    }
  }, [baseLayer, mapReady]);

  const updateTime = () => {
    setLastUpdate(new Date().toLocaleTimeString());
  };

  const updateMarkerPopup = (latitude: number, longitude: number) => {
    if (markerRef.current) {
      markerRef.current.bindPopup(`
        <div style="min-width: 200px; font-family: system-ui, -apple-system, sans-serif;">
          <h4 style="margin: 0 0 12px 0; font-weight: 600; font-size: 15px; color: #1e293b;">Property Location</h4>
          <div style="margin-bottom: 8px; font-size: 13px; color: #475569;"><strong style="color: #334155;">Latitude:</strong> ${latitude.toFixed(6)}</div>
          <div style="margin-bottom: 8px; font-size: 13px; color: #475569;"><strong style="color: #334155;">Longitude:</strong> ${longitude.toFixed(6)}</div>
          <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b;">
            ${new Date().toLocaleString()}
          </div>
        </div>
      `);
    }
  };

  const addToHistory = (latitude: number, longitude: number) => {
    const historyItem: LocationHistoryItem = {
      lat: latitude,
      lng: longitude,
      time: new Date().toLocaleTimeString(),
    };

    setLocationHistory((prev) => {
      const newHistory = [historyItem, ...prev];
      return newHistory.slice(0, 10);
    });
  };

  const handleShowLocation = () => {
    const latitude = parseFloat(lat.toString());
    const longitude = parseFloat(lng.toString());

    if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
      setLat(latitude);
      setLng(longitude);
      setZoom(Math.max(zoom, 16));
      addToHistory(latitude, longitude);
      updateTime();
      updateMarkerPopup(latitude, longitude);
      if (markerRef.current) {
        markerRef.current.openPopup();
      }
      toast.success(`Location updated to ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
    } else {
      toast.error('Please enter valid coordinates');
    }
  };

  const handleLocateUser = () => {
    if (coordsLocked) {
      toast.warning('Coordinates are locked. Click Edit to modify.');
      return;
    }

    if (navigator.geolocation) {
      toast.info('Locating your position...');
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const latitude = position.coords.latitude;
          const longitude = position.coords.longitude;
          setLat(latitude);
          setLng(longitude);
          setZoom(16);
          addToHistory(latitude, longitude);
          updateTime();
          updateMarkerPopup(latitude, longitude);
          toast.success(`Located at ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
        },
        (error) => {
          toast.error('Unable to retrieve your location');
        }
      );
    } else {
      toast.error('Geolocation is not supported');
    }
  };

  const handleSetLocation = () => {
    if (coordsLocked) {
      toast.warning('Coordinates are locked. Click Edit to modify.');
      return;
    }

    if (mapInstanceRef.current) {
      const center = mapInstanceRef.current.getCenter();
      const latitude = center.lat;
      const longitude = center.lng;

      setLat(latitude);
      setLng(longitude);
      updateMarkerPopup(latitude, longitude);
      if (markerRef.current) {
        markerRef.current.openPopup();
      }
      addToHistory(latitude, longitude);
      updateTime();
      toast.success(`Location set to ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
    }
  };

  const handleCaptureSnapshot = async () => {
    setCaptureStatus('capturing');
    toast.info('Capturing map snapshot in 5:3 ratio...');

    try {
      const mapContainer = mapRef.current;
      if (!mapContainer) {
        throw new Error('Map container not found');
      }

      const containerWidth = mapContainer.offsetWidth;
      const containerHeight = mapContainer.offsetHeight;

      const aspectRatio = 5 / 3;
      let captureWidth = containerWidth;
      let captureHeight = captureWidth / aspectRatio;

      if (captureHeight > containerHeight) {
        captureHeight = containerHeight;
        captureWidth = captureHeight * aspectRatio;
      }

      const offsetX = (containerWidth - captureWidth) / 2;
      const offsetY = (containerHeight - captureHeight) / 2;

      const canvas = await html2canvas(mapContainer, {
        useCORS: true,
        logging: false,
        scale: 2,
        allowTaint: false,
        x: offsetX,
        y: offsetY,
        width: captureWidth,
        height: captureHeight,
        backgroundColor: '#ffffff',
      });

      const dataUrl = canvas.toDataURL('image/png', 1.0);
      setSnapshot(dataUrl);
      setCaptureTime(new Date().toLocaleString());
      setCaptureDimensions(`${canvas.width} × ${canvas.height} (5:3)`);
      setCaptureStatus('captured');
      toast.success('Map captured successfully in perfect 5:3 ratio');
    } catch (err) {
      console.error('Capture failed:', err);
      setCaptureStatus('error');
      toast.error('Capture failed. Please try again.');
    }
  };

  const handleDownload = () => {
    if (!snapshot) {
      toast.error('No captured image available');
      return;
    }
    const a = document.createElement('a');
    a.href = snapshot;
    a.download = `surveymaster_map_${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success('Map downloaded');
  };

  const handleCopyDataUrl = () => {
    if (!snapshot) {
      toast.error('No captured image available');
      return;
    }
    navigator.clipboard.writeText(snapshot)
      .then(() => {
        toast.success('Data URL copied to clipboard');
      })
      .catch(() => {
        toast.error('Failed to copy');
      });
  };

  const handleExportToLocalStorage = () => {
    if (!snapshot) {
      toast.error('No captured image available');
      return;
    }

    localStorage.setItem('surveymaster_map_snapshot', snapshot);
    localStorage.setItem('surveymaster_map_coords', JSON.stringify({
      lat,
      lng,
      zoom,
      timestamp: new Date().toISOString(),
    }));
    toast.success('Exported to localStorage');
  };

  const codeSnippet = `// Import the captured map image
const mapImage = localStorage.getItem('surveymaster_map_snapshot');
const coords = JSON.parse(localStorage.getItem('surveymaster_map_coords') || '{}');

// Use in your component
<img 
  src={mapImage} 
  alt="Location Map"
  style={{ width: '100%', aspectRatio: '5/3' }}
/>`;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(codeSnippet)
      .then(() => toast.success('Code copied to clipboard!'))
      .catch(() => toast.error('Failed to copy'));
  };

  const handleToggleCoordinateLock = () => {
    if (coordsLocked) {
      setCoordsLocked(false);
      toast.info('Coordinates unlocked - You can now edit');
    } else {
      setCoordsLocked(true);
      toast.success('Coordinates saved and locked');
    }
  };

  const baseLayerOptions = [
    { id: 'osm', name: 'Street', icon: MapIcon, gradient: 'from-blue-500 to-blue-600' },
    { id: 'googleRoad', name: 'Google', icon: MapIcon, gradient: 'from-green-500 to-green-600' },
    { id: 'googleSat', name: 'Satellite', icon: Satellite, gradient: 'from-purple-500 to-purple-600' },
    { id: 'esri', name: 'ESRI', icon: Satellite, gradient: 'from-orange-500 to-orange-600' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-white overflow-auto">
      <div className={`min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 ${isFullscreen ? 'p-0' : 'p-2 sm:p-4 lg:p-6'} overflow-x-hidden`}>
        <div className={`mx-auto ${isFullscreen ? 'max-w-full' : 'max-w-[1800px]'}`}>
          {/* Main Layout */}
          <div className={`grid gap-4 sm:gap-6 ${isFullscreen ? 'grid-cols-1' : showA4Preview ? 'lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_400px_400px]' : 'lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_400px]'}`}>
            {/* Map Column */}
            <Card className={`overflow-hidden border-0 shadow-2xl ${isFullscreen ? 'fixed inset-0 z-50 rounded-none' : 'rounded-2xl sm:rounded-3xl'}`}>
              <CardHeader className="border-b bg-gradient-to-r from-white via-slate-50 to-white p-4 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="rounded-lg sm:rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 p-2 sm:p-3 shadow-lg">
                      <MapIcon className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                        SURVEYMASTER
                      </CardTitle>
                      <p className="text-slate-600 mt-0.5 sm:mt-1 text-xs sm:text-sm">
                        Professional Location Identification
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1 sm:gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handleLocateUser}
                      title="Find my location"
                      className="hover:scale-110 hover:shadow-lg transition-all duration-300 hover:bg-blue-50 hover:border-blue-300 h-8 w-8 sm:h-10 sm:w-10"
                    >
                      <Navigation className="h-3 w-3 sm:h-4 sm:w-4" />
                    </Button>
                    {!isFullscreen && (
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setShowA4Preview(!showA4Preview)}
                        className="hover:scale-110 transition-all duration-300 hover:bg-purple-50 hover:border-purple-300 h-8 w-8 sm:h-10 sm:w-10"
                        title="Toggle A4 Report Preview"
                      >
                        <FileText className="h-3 w-3 sm:h-4 sm:w-4" />
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setIsFullscreen(!isFullscreen)}
                      className="hover:scale-110 transition-all duration-300 h-8 w-8 sm:h-10 sm:w-10"
                      title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                    >
                      {isFullscreen ? <Minimize className="h-3 w-3 sm:h-4 sm:w-4" /> : <Expand className="h-3 w-3 sm:h-4 sm:w-4" />}
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={onClose}
                      className="hover:scale-110 transition-all duration-300 hover:bg-red-50 hover:border-red-300 h-8 w-8 sm:h-10 sm:w-10"
                      title="Close Map"
                    >
                      <X className="h-3 w-3 sm:h-4 sm:w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-4 sm:p-6 space-y-4 sm:space-y-5">
                {/* Coordinate Inputs */}
                <div className="space-y-4 p-4 sm:p-5 bg-gradient-to-br from-slate-50 via-blue-50/50 to-slate-50 rounded-2xl border-2 border-blue-100 shadow-inner">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2 text-slate-700">
                        <CircleDot className="h-3.5 w-3.5 text-blue-600" />
                        Latitude
                      </Label>
                      <Input
                        type="number"
                        step="any"
                        value={lat}
                        onChange={(e) => !coordsLocked && setLat(parseFloat(e.target.value) || 0)}
                        disabled={coordsLocked}
                        className="coordinate-input bg-white shadow-sm border-slate-200 focus:border-blue-400 focus:ring-blue-200 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
                        placeholder="Enter latitude"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2 text-slate-700">
                        <CircleDot className="h-3.5 w-3.5 text-blue-600" />
                        Longitude
                      </Label>
                      <Input
                        type="number"
                        step="any"
                        value={lng}
                        onChange={(e) => !coordsLocked && setLng(parseFloat(e.target.value) || 0)}
                        disabled={coordsLocked}
                        className="coordinate-input bg-white shadow-sm border-slate-200 focus:border-blue-400 focus:ring-blue-200 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
                        placeholder="Enter longitude"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Button
                      onClick={handleToggleCoordinateLock}
                      variant={coordsLocked ? "default" : "outline"}
                      className={`${coordsLocked
                        ? 'bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white'
                        : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white'
                        } shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300`}
                      title={coordsLocked ? "Click to unlock and edit coordinates" : "Click to save and lock coordinates"}
                    >
                      {coordsLocked ? (
                        <>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </>
                      ) : (
                        <>
                          <Save className="mr-2 h-4 w-4" />
                          Save
                        </>
                      )}
                    </Button>
                    <Button
                      onClick={handleShowLocation}
                      disabled={coordsLocked}
                      className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <MapPin className="mr-2 h-4 w-4" />
                      Show
                    </Button>
                    <Button
                      onClick={handleSetLocation}
                      disabled={coordsLocked}
                      className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <MapPin className="mr-2 h-4 w-4" />
                      Set Center
                    </Button>
                  </div>
                </div>

                {/* Lock Status Indicator */}
                {coordsLocked && (
                  <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-orange-50 to-red-50 border-2 border-orange-200 rounded-2xl shadow-md animate-in fade-in duration-300">
                    <Lock className="h-5 w-5 text-orange-600 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-orange-900 font-medium" style={{ fontSize: '14px' }}>
                        Coordinates Locked
                      </p>
                      <p className="text-orange-700" style={{ fontSize: '12px' }}>
                        Values are protected from accidental changes. Click "Edit" to modify.
                      </p>
                    </div>
                    <Badge className="bg-orange-100 text-orange-700 border border-orange-300">
                      <Lock className="h-3 w-3" />
                    </Badge>
                  </div>
                )}

                {/* Base Layer Selection */}
                <div className="space-y-3">
                  <Label className="flex items-center gap-2 text-slate-700">
                    <Layers className="h-4 w-4 text-blue-600" />
                    Map Layer Selection
                  </Label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {baseLayerOptions.map((option) => {
                      const Icon = option.icon;
                      const isActive = baseLayer === option.id;
                      return (
                        <button
                          key={option.id}
                          onClick={() => setBaseLayer(option.id as BaseLayer)}
                          className={`group relative flex flex-col items-center gap-3 rounded-2xl p-5 transition-all duration-300 ${isActive
                            ? `bg-gradient-to-br ${option.gradient} text-white shadow-xl scale-105`
                            : 'bg-white hover:bg-slate-50 text-slate-700 border-2 border-slate-200 hover:border-blue-300 hover:shadow-lg hover:scale-105'
                            }`}
                        >
                          <Icon className={`h-7 w-7 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                          <span className="font-semibold" style={{ fontSize: '16px' }}>{option.name}</span>
                          {isActive && (
                            <Check className="absolute top-2 right-2 h-6 w-6 animate-in zoom-in duration-300" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Map Container */}
                <div className="relative overflow-hidden rounded-xl sm:rounded-2xl border-2 sm:border-4 border-slate-200 shadow-2xl hover:shadow-3xl transition-shadow duration-300">
                  <div
                    ref={mapRef}
                    className="h-[400px] sm:h-[500px] w-full"
                  />

                  {/* 5:3 Capture Guide Overlay */}
                  {showCaptureGuide && (
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                      <div
                        className="border-4 border-dashed border-blue-500 bg-blue-500/5 rounded-xl"
                        style={{
                          aspectRatio: '5/3',
                          maxWidth: '90%',
                          maxHeight: '90%',
                        }}
                      >
                        <div className="absolute top-2 left-2 bg-blue-600 text-white px-3 py-1 rounded-lg text-xs font-medium shadow-lg">
                          5:3 Capture Area
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Zoom Control */}
                <div className="flex items-center gap-3 sm:gap-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-slate-50 via-blue-50/50 to-slate-50 p-4 sm:p-5 border-2 border-blue-100 shadow-inner">
                  <MapIcon className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 flex-shrink-0" />
                  <span className="text-slate-700 font-medium text-xs sm:text-sm whitespace-nowrap">Zoom Level</span>
                  <Slider
                    value={[zoom]}
                    onValueChange={(value) => setZoom(value[0])}
                    min={MIN_ZOOM}
                    max={MAX_ZOOM}
                    step={1}
                    className="flex-1"
                  />
                  <Badge variant="secondary" className="min-w-[50px] sm:min-w-[60px] justify-center bg-blue-100 text-blue-700 border border-blue-200 shadow-sm">
                    {zoom}
                  </Badge>
                </div>

                {/* Capture Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl sm:rounded-2xl bg-gradient-to-r from-green-50 via-emerald-50 to-green-50 p-4 sm:p-5 border-2 border-green-200 shadow-lg">
                  <div className="flex gap-2 sm:gap-3 flex-wrap">
                    <Button
                      onClick={handleCaptureSnapshot}
                      className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-md hover:shadow-xl hover:scale-105 transition-all duration-300 text-sm sm:text-base"
                      size="sm"
                    >
                      <Camera className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                      Capture
                    </Button>
                    <Button
                      variant="outline"
                      onClick={handleDownload}
                      disabled={!snapshot}
                      className="hover:bg-green-50 hover:border-green-300 hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                      size="sm"
                    >
                      <Download className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                      Download
                    </Button>
                    <Button
                      variant={showCaptureGuide ? "default" : "outline"}
                      onClick={() => setShowCaptureGuide(!showCaptureGuide)}
                      className={`transition-all duration-300 text-sm sm:text-base ${showCaptureGuide ? 'bg-blue-600 hover:bg-blue-700' : 'hover:bg-blue-50 hover:border-blue-300'}`}
                      title="Toggle capture area guide"
                      size="sm"
                    >
                      <Layers className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                      {showCaptureGuide ? 'Hide' : 'Show'}
                    </Button>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <span style={{ fontSize: '11px' }} className="sm:text-xs font-medium">Updated: {lastUpdate}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Right Panel */}
            {!isFullscreen && (
              <aside className="flex flex-col gap-6 max-h-screen overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100">
                {/* Snapshot Preview Card */}
                <Card className="overflow-hidden border-0 shadow-2xl rounded-3xl hover:shadow-3xl transition-shadow duration-300">
                  <CardHeader className="border-b bg-gradient-to-r from-white via-slate-50 to-white p-6">
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-3">
                        <div className="rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 p-3 shadow-lg">
                          <Camera className="h-5 w-5 text-white" />
                        </div>
                        <span>Captured Preview</span>
                      </CardTitle>
                      <Badge
                        variant={captureStatus === 'captured' ? 'default' : 'secondary'}
                        className={`${captureStatus === 'captured'
                          ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-md'
                          : captureStatus === 'capturing'
                            ? 'bg-red-100 text-red-800 border border-red-200'
                            : 'bg-slate-200 text-slate-700'
                          } animate-in zoom-in duration-300`}
                      >
                        {captureStatus === 'captured' ? '✓ Captured' : captureStatus === 'capturing' ? 'Capturing...' : 'Not Captured'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <div className="aspect-[5/3] overflow-hidden rounded-2xl border-4 border-slate-200 bg-gradient-to-br from-blue-50 to-slate-100 shadow-inner hover:shadow-lg transition-shadow duration-300">
                      {snapshot ? (
                        <img
                          src={snapshot}
                          alt="Map snapshot"
                          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center text-slate-400 p-4 text-center">
                          <Camera className="h-16 w-16 mb-4 opacity-50 animate-pulse" />
                          <p style={{ fontSize: '15px' }} className="font-medium">Click "Capture Map" to preview</p>
                          <p style={{ fontSize: '13px' }} className="mt-2">Perfect 5:3 Ratio for A4 Reports</p>
                        </div>
                      )}
                    </div>

                    {snapshot && (
                      <>
                        <div className="grid grid-cols-2 gap-3 text-center">
                          <div className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 p-4 border border-blue-200 shadow-sm hover:shadow-md transition-shadow duration-300">
                            <p className="text-slate-500" style={{ fontSize: '11px' }}>Captured</p>
                            <p style={{ fontSize: '13px' }} className="mt-1 font-medium text-slate-700">{captureTime}</p>
                          </div>
                          <div className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 p-4 border border-blue-200 shadow-sm hover:shadow-md transition-shadow duration-300">
                            <p className="text-slate-500" style={{ fontSize: '11px' }}>Dimensions</p>
                            <p style={{ fontSize: '13px' }} className="mt-1 font-medium text-slate-700">{captureDimensions}</p>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <Button
                            onClick={handleExportToLocalStorage}
                            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md hover:shadow-xl hover:scale-105 transition-all duration-300"
                          >
                            <FileText className="mr-2 h-4 w-4" />
                            Export to Report
                          </Button>
                          <Button
                            onClick={handleCopyDataUrl}
                            variant="outline"
                            className="w-full hover:bg-blue-50 hover:border-blue-300 hover:scale-105 transition-all duration-300"
                          >
                            <Copy className="mr-2 h-4 w-4" />
                            Copy Data URL
                          </Button>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>

                {/* Location Details & History */}
                <Card className="overflow-hidden border-0 shadow-2xl rounded-3xl hover:shadow-3xl transition-shadow duration-300">
                  <Tabs defaultValue="details" className="w-full">
                    <CardHeader className="border-b bg-gradient-to-r from-white via-slate-50 to-white p-6 pb-4">
                      <TabsList className="grid w-full grid-cols-2 bg-slate-100 p-1 rounded-xl">
                        <TabsTrigger value="details" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md transition-all duration-300">Details</TabsTrigger>
                        <TabsTrigger value="history" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md transition-all duration-300">History</TabsTrigger>
                      </TabsList>
                    </CardHeader>
                    <CardContent className="p-6">
                      <TabsContent value="details" className="mt-0 space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 p-4 border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105">
                            <p className="text-slate-500 flex items-center gap-1" style={{ fontSize: '12px' }}>
                              <CircleDot className="h-3 w-3" />
                              Latitude
                            </p>
                            <p className="mt-1 text-blue-600" data-coord-display>{lat.toFixed(6)}</p>
                          </div>
                          <div className="rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 p-4 border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105">
                            <p className="text-slate-500 flex items-center gap-1" style={{ fontSize: '12px' }}>
                              <CircleDot className="h-3 w-3" />
                              Longitude
                            </p>
                            <p className="mt-1 text-blue-600" data-coord-display>{lng.toFixed(6)}</p>
                          </div>
                          <div className="rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 p-4 border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105">
                            <p className="text-slate-500" style={{ fontSize: '11px' }}>Zoom Level</p>
                            <p style={{ fontSize: '14px' }} className="mt-1 font-medium text-slate-700">{zoom}</p>
                          </div>
                          <div className="rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 p-4 border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105">
                            <p className="text-slate-500" style={{ fontSize: '11px' }}>Updated</p>
                            <p style={{ fontSize: '14px' }} className="mt-1 font-medium text-slate-700">{lastUpdate}</p>
                          </div>
                        </div>

                        <div className="rounded-xl border-l-4 border-blue-600 bg-gradient-to-r from-blue-50 to-blue-100/50 p-4 shadow-sm">
                          <p className="text-blue-700 flex items-center gap-2" style={{ fontSize: '13px' }}>
                            <MapPin className="h-4 w-4" />
                            <span className="font-medium">Drag marker to adjust location</span>
                          </p>
                        </div>
                      </TabsContent>

                      <TabsContent value="history" className="mt-0">
                        <div className="space-y-2 max-h-[320px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100">
                          {locationHistory.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-10 text-slate-400">
                              <RotateCcw className="h-12 w-12 mb-3 opacity-50 animate-pulse" />
                              <p style={{ fontSize: '14px' }} className="font-medium">No history yet</p>
                            </div>
                          ) : (
                            locationHistory.map((item, index) => (
                              <div
                                key={index}
                                className="flex items-center justify-between rounded-xl border-2 border-slate-200 bg-gradient-to-r from-slate-50 to-white p-4 transition-all duration-300 hover:bg-gradient-to-r hover:from-blue-50 hover:to-white hover:border-blue-300 hover:shadow-md hover:scale-105"
                              >
                                <div>
                                  <p style={{ fontSize: '13px' }} className="font-medium text-slate-700">{item.lat.toFixed(6)}, {item.lng.toFixed(6)}</p>
                                  <p className="text-slate-500" style={{ fontSize: '11px' }}>{item.time}</p>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setLat(item.lat);
                                    setLng(item.lng);
                                    toast.success('Location restored');
                                  }}
                                  className="hover:bg-blue-100 hover:scale-110 transition-all duration-300"
                                >
                                  <RotateCcw className="h-4 w-4" />
                                </Button>
                              </div>
                            ))
                          )}
                        </div>
                      </TabsContent>
                    </CardContent>
                  </Tabs>
                </Card>

                {/* Code Snippet for Transport - Collapsible */}
                <Collapsible open={showCodeSnippet} onOpenChange={setShowCodeSnippet}>
                  <Card className="overflow-hidden border-0 shadow-2xl rounded-3xl hover:shadow-3xl transition-shadow duration-300">
                    <CollapsibleTrigger asChild>
                      <CardHeader className="border-b bg-gradient-to-r from-white via-slate-50 to-white p-6 cursor-pointer hover:bg-slate-100 transition-colors">
                        <div className="flex items-center justify-between">
                          <CardTitle className="flex items-center gap-3">
                            <div className="rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 p-3 shadow-lg">
                              <Code2 className="h-5 w-5 text-white" />
                            </div>
                            <span>Image Transport Code</span>
                          </CardTitle>
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                              {showCodeSnippet ? 'Hide' : 'Show'}
                            </Badge>
                            {showCodeSnippet ? <ChevronUp className="h-5 w-5 text-slate-500" /> : <ChevronDown className="h-5 w-5 text-slate-500" />}
                          </div>
                        </div>
                      </CardHeader>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <CardContent className="p-0">
                        <div className="relative group">
                          <pre className="overflow-x-auto bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-slate-100 hover:from-slate-800 hover:to-slate-700 transition-all duration-300" style={{ fontSize: '12px', lineHeight: '1.7' }}>
                            <code>{codeSnippet}</code>
                          </pre>
                          <div className="absolute top-4 right-4">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleCopyCode}
                              className="bg-white/10 hover:bg-white/20 text-white border-white/20 hover:scale-110 transition-all duration-300"
                            >
                              <Copy className="mr-2 h-3 w-3" />
                              Copy
                            </Button>
                          </div>
                        </div>
                        <div className="p-6 bg-gradient-to-r from-purple-50 to-indigo-50 border-t-2 border-purple-100">
                          <div className="flex items-start gap-3">
                            <ArrowRight className="h-5 w-5 text-purple-600 mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="text-purple-900 font-medium" style={{ fontSize: '13px' }}>
                                Copy this code to transport your map image anywhere
                              </p>
                              <p className="mt-1 text-purple-700" style={{ fontSize: '12px' }}>
                                Image is stored in localStorage with perfect 5:3 aspect ratio
                              </p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </CollapsibleContent>
                  </Card>
                </Collapsible>
              </aside>
            )}

            {/* A4 Report Preview */}
            {!isFullscreen && showA4Preview && (
              <div className="animate-in fade-in slide-in-from-right-8 duration-700">
                <A4ReportPreview
                  snapshot={snapshot}
                  lat={lat}
                  lng={lng}
                  zoom={zoom}
                  onToggle={() => setShowA4Preview(false)}
                />
              </div>
            )}
          </div>

          {/* Compact Footer */}
          {!isFullscreen && (
            <footer className="mt-8 pt-6 border-t border-slate-200">
              <div className="flex items-center justify-between text-slate-500">
                <p style={{ fontSize: '13px' }}>
                  © 2025 Professional Mapping Tool
                </p>
                <p style={{ fontSize: '13px' }} className="flex items-center gap-2">
                  <span className="font-medium">SURVEYMASTER</span>
                  <span>•</span>
                  <span>Powered by Leaflet</span>
                  <span>•</span>
                  <span>© OpenStreetMap</span>
                </p>
              </div>
            </footer>
          )}
        </div>
      </div>
    </div>
  );
};

export default MapPage;
