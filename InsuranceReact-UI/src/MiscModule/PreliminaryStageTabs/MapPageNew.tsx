import React, { useState, useEffect, useRef } from "react";
import {
  MapPin,
  Expand,
  Minimize,
  Navigation,
  Camera,
  Download,
  FileText,
  Copy,
  RotateCcw,
  Map as MapIcon,
  Satellite,
  Layers,
  Check,
  Code2,
  ArrowRight,
  CircleDot,
  ChevronDown,
  ChevronUp,
  Lock,
  Edit,
  Save,
  X,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Slider } from "../../components/ui/slider";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/tabs";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../components/ui/collapsible";
import html2canvas from "html2canvas-pro";
import { A4ReportPreview } from "../other/A4ReportPreview";
import { useDispatch, useSelector } from "react-redux";
import {
  setMapSnapshot,
  updateCoordinates,
} from "../../store/slices/mapSnapshotSlice";
import type { RootState } from "../../store/store";
import axios from "axios";
import { toast } from "sonner";
import { API_BASE_URL } from "../../api-constants/baseUrls";
import { miscPhotoWizardService } from "../services/misc-photo-wizard-service";

const DEFAULT_COORDS = { lat: 28.61, lng: 77.23 };
const MIN_ZOOM = 3;
const MAX_ZOOM = 19;

type BaseLayer = "osm" | "esri" | "googleRoad" | "googleSat";
interface LocationHistoryItem {
  lat: number;
  lng: number;
  time: string;
}
declare const L: any;
interface MapPageProps {
  onClose: () => void;
  uuid: string;
  referenceNo: string;
  cattleintimationgenid: number;
  tagNo: string;
  onMapImageUpdate?: (
    image: string,
    imageUuid?: string,
    lat?: number,
    lng?: number,
    address?: string,
  ) => void;
  onCoordinatesUpdate?: (lat: number, lng: number) => void;
}
const MapPageNew: React.FC<MapPageProps> = ({
  onClose,
  uuid,
  referenceNo,
  cattleintimationgenid,
  tagNo,
  onMapImageUpdate,
  onCoordinatesUpdate,
}) => {
  const dispatch = useDispatch();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const currentLayerRef = useRef<any>(null);
  const mapSnapshotData = useSelector(
    (state: RootState) => state.mapSnapshot.snapshots[uuid],
  );
  const initialLat = mapSnapshotData?.coordinates?.lat ?? DEFAULT_COORDS.lat;
  const initialLng = mapSnapshotData?.coordinates?.lng ?? DEFAULT_COORDS.lng;
  const initialZoom = mapSnapshotData?.coordinates?.zoom ?? 5;
  const [lat, setLat] = useState(initialLat);
  const [lng, setLng] = useState(initialLng);
  const [address, setAddress] = useState("Fetching address...");
  const [zoom, setZoom] = useState(initialZoom);
  const [baseLayer, setBaseLayer] = useState<BaseLayer>("osm");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [snapshot, setSnapshot] = useState<string | null>(null);
  const [captureStatus, setCaptureStatus] = useState<
    "idle" | "capturing" | "captured" | "error"
  >("idle");
  const [captureTime, setCaptureTime] = useState<string>("-");
  const [captureDimensions, setCaptureDimensions] = useState<string>("-");
  const [coordsLocked, setCoordsLocked] = useState(false);
  const [locationHistory, setLocationHistory] = useState<LocationHistoryItem[]>(
    [],
  );
  const [lastUpdate, setLastUpdate] = useState<string>("-");
  const [mapReady, setMapReady] = useState(false);
  const [showA4Preview, setShowA4Preview] = useState(false);
  const [showCodeSnippet, setShowCodeSnippet] = useState(false);
  const [showCaptureGuide, setShowCaptureGuide] = useState(false);
  const [mapImageUuid, setMapImageUuid] = useState<string | null>(null);
  const [previousMapUuid, setPreviousMapUuid] = useState<string | null>(null);
  const payload = {
    cattleIntimationGenId: cattleintimationgenid,
    referenceNo: referenceNo,
    coordinates: [
      {
        latitude: lat.toString(),
        longitude: lng.toString(),
        address: address,
      },
    ],
  };
  const assetDetail = useSelector(
    (state: RootState) =>
      state.miscIntimation.cattleIntimationDetails?.assetDetail,
  );
  console.log(assetDetail);
  const companyGenId = useSelector(
    (state: RootState) =>
      state.miscIntimation.cattleIntimationDetails?.metaData?.companyGenId,
  );
  const effectiveCompanyGenId =
    companyGenId || localStorage.getItem("companyGenId") || "";
  const effectiveVehicleNumber = tagNo || assetDetail || "";
  const saveCoordinates = async () => {
    try {
      console.log("[MapPageNew] Saving coordinates:", {
        lat,
        lng,
        cattleIntimationGenId: cattleintimationgenid,
        assetDetail,
        companyGenId,
        referenceNo,
      });

      const response = await miscPhotoWizardService.saveCattleCoordinates({
        assetDetail: assetDetail ?? "",
        companyGenId: String(effectiveCompanyGenId),
        referenceNo: referenceNo,
        cattleIntimationGenId: String(cattleintimationgenid),
        coordinates: [
          {
            latitude: lat.toString(),
            longitude: lng.toString(),
          },
        ],
      });

      console.log("[MapPageNew] Coordinates saved successfully:", response);

      // Keep Redux synchronized
      dispatch(
        updateCoordinates({
          uuid,
          lat,
          lng,
        }),
      );

      // Notify parent
      onCoordinatesUpdate?.(lat, lng);

      return response;
    } catch (error) {
      console.error("[MapPageNew] Failed to save coordinates:", error);

      throw error;
    }
  };

  useEffect(() => {
    if (!uuid) return;
    const savedSnapshot = localStorage.getItem(
      `surveymaster_map_snapshot_${uuid}`,
    );
    const savedCoords = JSON.parse(
      localStorage.getItem(`surveymaster_map_coords_${uuid}`) || "{}",
    );
    if (savedSnapshot) {
      setSnapshot(savedSnapshot);
    }
    if (savedCoords.lat && savedCoords.lng) {
      setLat(savedCoords.lat);
      setLng(savedCoords.lng);
      setZoom(savedCoords.zoom || 15);
    }
  }, [uuid]);
  useEffect(() => {
    const fetchSurveyCoordinates = async () => {
      if (!cattleintimationgenid) {
        console.warn(
          "[MapPageNew] No cattleIntimationGenId available for coordinate fetch",
        );
        return;
      }

      try {
        console.log(
          "[MapPageNew] Fetching coordinates for:",
          cattleintimationgenid,
        );

        const response = await miscPhotoWizardService.getCattleCoordinates({
          cattleIntimationGenId: cattleintimationgenid,
        });

        console.log("[MapPageNew] RAW coordinates response:", response);

        const coordinate = response;

        if (!coordinate) {
          console.warn("[MapPageNew] No coordinates returned from API");
          return;
        }

        const apiLat = Number(coordinate.latitude);
        const apiLng = Number(coordinate.longitude);
        const apiAddress = coordinate.address || "";

        if (!Number.isFinite(apiLat) || !Number.isFinite(apiLng)) {
          console.warn("[MapPageNew] Invalid coordinates:", coordinate);
          return;
        }
        console.log("[MapPageNew] Using API coordinates:", {
          lat: apiLat,
          lng: apiLng,
          address: apiAddress,
        });

        // Update MapPage local state directly.
        setLat(apiLat);
        setLng(apiLng);

        if (apiAddress) {
          setAddress(apiAddress);
        }

        // Keep Redux in sync when a snapshot already exists.
        if (mapSnapshotData) {
          dispatch(
            updateCoordinates({
              uuid,
              lat: apiLat,
              lng: apiLng,
            }),
          );
        }
      } catch (error) {
        console.error(
          "[MapPageNew] Failed to fetch survey coordinates:",
          error,
        );
      }
    };

    fetchSurveyCoordinates();
  }, [cattleintimationgenid]);
  useEffect(() => {
    if (!mapSnapshotData?.coordinates) return;
    const {
      lat: reduxLat,
      lng: reduxLng,
      zoom: reduxZoom,
    } = mapSnapshotData.coordinates;
    if (reduxLat === lat && reduxLng === lng && reduxZoom === zoom) {
      console.log("[MapPageNew] Coordinates already in sync");
      return;
    }
    console.log("[MapPageNew] Updating map state from Redux");
    setLat(reduxLat);
    setLng(reduxLng);
    if (reduxZoom) {
      setZoom(reduxZoom);
    }
    addToHistory(reduxLat, reduxLng);
    updateTime();
  }, [mapSnapshotData?.coordinates]);
  useEffect(() => {
    fetchAddress(lat, lng);
  }, [lat, lng]);
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;
    const loadLeaflet = async () => {
      if (
        !document.querySelector(
          'link[href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"]',
        )
      ) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }
      if (!(window as any).L) {
        const script = document.createElement("script");
        script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
        script.onload = initMap;
        document.body.appendChild(script);
      } else {
        initMap();
      }
    };
    const initMap = () => {
      if (
        typeof window !== "undefined" &&
        (window as any).L &&
        mapRef.current
      ) {
        const L = (window as any).L;
        if (mapInstanceRef.current) return;
        const map = L.map(mapRef.current, {
          zoomControl: true,
          attributionControl: true,
          minZoom: MIN_ZOOM,
          maxZoom: MAX_ZOOM,
          preferCanvas: true,
          renderer: L.canvas(),
        }).setView([initialLat, initialLng], initialZoom);
        mapInstanceRef.current = map;
        map.attributionControl.setPrefix("");
        const osmLayer = L.tileLayer(
          "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
          {
            attribution: "SURVEYMASTER | Leaflet | © OpenStreetMap",
            crossOrigin: true,
            maxZoom: 19,
            keepBuffer: 2,
          },
        ).addTo(map);
        currentLayerRef.current = osmLayer;
        const customIcon = L.divIcon({
          html: `<div style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); width: 32px; height: 32px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); box-shadow: 0 3px 10px rgba(37, 99, 235, 0.4); border: 3px solid white;"></div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 32],
          popupAnchor: [0, -32],
          className: "custom-marker",
        });
        const marker = L.marker([initialLat, initialLng], {
          draggable: true,
          icon: customIcon,
        }).addTo(map);
        marker.bindPopup(`
          <div style="min-width: 200px; font-family: system-ui, -apple-system, sans-serif;">
            <h4 style="margin: 0 0 12px 0; font-weight: 600; font-size: 15px; color: #1e293b;">Property Location</h4>
            <div style="margin-bottom: 8px; font-size: 13px; color: #475569;">
              <strong style="color: #334155;">Address:</strong>
            </div>
            <div style="font-size: 13px; color: #475569; line-height: 1.5;">
              ${address}
            </div>            
            <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b;">
              ${new Date().toLocaleString()}
            </div>
          </div>
        `);
        markerRef.current = marker;
        marker.on("dragend", function () {
          const position = marker.getLatLng();
          if (!coordsLocked) {
            setLat(position.lat);
            setLng(position.lng);
            fetchAddress(position.lat, position.lng);
            updateTime();
            addToHistory(position.lat, position.lng);
            updateMarkerPopup(position.lat, position.lng, address);
          } else {
            setTimeout(() => {
              marker.setLatLng([lat, lng]);
            }, 0);
            toast.warning("Coordinates are locked. Click Edit to modify.");
          }
        });

        map.on("zoomend", () => {
          setZoom(map.getZoom());
          updateTime();
        });

        map.on("moveend", () => {
          updateTime();
        });

        setMapReady(true);
        updateTime();
        addToHistory(initialLat, initialLng);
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
      mapInstanceRef.current.setView([lat, lng], zoom, {
        animate: true,
        duration: 0.5,
      });
      markerRef.current.setLatLng([lat, lng]);
      if (coordsLocked) {
        markerRef.current.dragging.disable();
      } else {
        markerRef.current.dragging.enable();
      }
    }
  }, [lat, lng, zoom, coordsLocked, mapReady]);
  useEffect(() => {
    if (!mapInstanceRef.current || !mapReady) return;
    const L = (window as any).L;
    if (!L) return;
    if (currentLayerRef.current) {
      mapInstanceRef.current.removeLayer(currentLayerRef.current);
    }
    let newLayer;
    let layerName = "";
    switch (baseLayer) {
      case "osm":
        newLayer = L.tileLayer(
          "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
          {
            attribution: "SURVEYMASTER | Leaflet | © OpenStreetMap",
            crossOrigin: true,
            maxZoom: 19,
            keepBuffer: 2,
          },
        );
        layerName = "OpenStreetMap";
        break;
      case "esri":
        newLayer = L.tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          {
            attribution: "SURVEYMASTER | Leaflet | © Esri",
            crossOrigin: true,
            maxZoom: 19,
            keepBuffer: 2,
          },
        );
        layerName = "ESRI Satellite";
        break;
      case "googleRoad":
        newLayer = L.tileLayer(
          "https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}",
          {
            attribution: "SURVEYMASTER | Leaflet | © Google",
            maxZoom: 20,
            keepBuffer: 2,
          },
        );
        layerName = "Google Roads";
        break;
      case "googleSat":
        newLayer = L.tileLayer(
          "https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}",
          {
            attribution: "SURVEYMASTER | Leaflet | © Google",
            maxZoom: 20,
            keepBuffer: 2,
          },
        );
        layerName = "Google Satellite";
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
  const fetchAddress = async (latitude: number, longitude: number) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`,
      );

      const data = await response.json();

      const newAddress = data.display_name || "Address not found";

      setAddress(newAddress);

      updateMarkerPopup(latitude, longitude, newAddress);
    } catch (error) {
      console.error(error);
      setAddress("Unable to fetch address");
    }
  };
  const updateMarkerPopup = (
    latitude: number,
    longitude: number,
    currentAddress: string,
  ) => {
    if (markerRef.current) {
      markerRef.current.bindPopup(`
        <div style="min-width:220px;font-family:system-ui;">
            <h4>Property Location</h4>

            <div style="font-weight:600;margin-bottom:8px;">
              📍 Address
            </div>

            <div style="line-height:1.5;font-size:13px;">
              ${currentAddress}
            </div>

            <hr/>

            <div style="font-size:12px;color:#666;">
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
      fetchAddress(latitude, longitude);
      setZoom(Math.max(zoom, 16));
      addToHistory(latitude, longitude);
      updateTime();
      updateMarkerPopup(latitude, longitude, address);
      if (markerRef.current) {
        markerRef.current.openPopup();
      }
      toast.success(
        `Location updated to ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
      );
    } else {
      toast.error("Please enter valid coordinates");
    }
  };
  const handleLocateUser = () => {
    if (coordsLocked) {
      toast.warning("Coordinates are locked. Click Edit to modify.");
      return;
    }
    if (navigator.geolocation) {
      toast.info("Locating your position...");
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const latitude = position.coords.latitude;
          const longitude = position.coords.longitude;
          setLat(latitude);
          setLng(longitude);
          fetchAddress(latitude, longitude);
          setZoom(16);
          addToHistory(latitude, longitude);
          updateTime();
          updateMarkerPopup(latitude, longitude, address);
          toast.success(
            `Located at ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
          );
        },
        (error) => {
          toast.error("Unable to retrieve your location");
        },
      );
    } else {
      toast.error("Geolocation is not supported");
    }
  };
  const handleSetLocation = () => {
    if (coordsLocked) {
      toast.warning("Coordinates are locked. Click Edit to modify.");
      return;
    }
    if (mapInstanceRef.current) {
      const center = mapInstanceRef.current.getCenter();
      const latitude = center.lat;
      const longitude = center.lng;
      setLat(latitude);
      setLng(longitude);
      fetchAddress(latitude, longitude);
      updateMarkerPopup(latitude, longitude, address);
      if (markerRef.current) {
        markerRef.current.openPopup();
      }
      addToHistory(latitude, longitude);
      updateTime();
      toast.success(
        `Location set to ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
      );
    }
  };
  const handleCaptureSnapshot = async () => {
    if (!mapRef.current || !mapInstanceRef.current || !markerRef.current)
      return;

    setCaptureStatus("capturing");

    try {
      const map = mapInstanceRef.current;
      // Save current state
      const previousZoom = map.getZoom();
      const previousCenter = map.getCenter();

      // Center on marker
      const markerPosition = markerRef.current.getLatLng();

      // Zoom in for capture
      map.setView(markerPosition, Math.max(map.getZoom(), 17), {
        animate: false,
      });

      // Wait for tiles to finish loading
      await new Promise((resolve) => {
        map.once("moveend", resolve);
      });

      await new Promise((resolve) => setTimeout(resolve, 600));

      // Close popup so it doesn't appear in the captured image
      markerRef.current?.closePopup();

      // Capture
      const canvas = await html2canvas(mapRef.current!, {
        useCORS: true,
      });

      const dataUrl = canvas.toDataURL("image/jpeg", 0.9);

      setSnapshot(dataUrl);
      localStorage.setItem(
        `surveymaster_map_snapshot_${cattleintimationgenid}`,
        dataUrl,
      );
      dispatch(
        setMapSnapshot({
          uuid: String(uuid || cattleintimationgenid),
          snapshot: dataUrl,
          captureTime: new Date().toISOString(),
          captureDimensions: `${canvas.width} × ${canvas.height}`,
          coordinates: { lat, lng, zoom },
        }),
      );

      localStorage.setItem(
        `surveymaster_map_coords_${cattleintimationgenid}`,
        JSON.stringify({
          lat,
          lng,
          zoom,
          address,
          timestamp: new Date().toISOString(),
        }),
      );
      console.log("Address being sent:", address);
      onMapImageUpdate?.(dataUrl, mapImageUuid ?? undefined, lat, lng, address);
      setCaptureTime(new Date().toLocaleString());
      setCaptureDimensions(`${canvas.width} × ${canvas.height}`);

      await uploadMapSnapshotToServer(dataUrl);
      await saveCoordinates();

      setCaptureStatus("captured");

      toast.success("Map captured successfully!");

      // Restore previous view
      map.setView(previousCenter, previousZoom, {
        animate: false,
      });
      // Re-open popup after restoring the map
      markerRef.current?.openPopup();
    } catch (err) {
      setCaptureStatus("error");
      toast.error("Failed to capture map");
    }
  };
  const handleDownload = () => {
    if (!snapshot) {
      toast.error("No captured image available");
      return;
    }
    try {
      const a = document.createElement("a");
      a.href = snapshot;
      a.download = `surveymaster_map_${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success("Map downloaded as JPEG");
    } catch (err) {
      toast.error("Download failed. Please try again.");
    }
  };
  const handleCopyDataUrl = () => {
    if (!snapshot) {
      toast.error("No captured image available");
      return;
    }
    navigator.clipboard
      .writeText(snapshot)
      .then(() => {
        toast.success("Data URL copied to clipboard");
      })
      .catch(() => {
        toast.error("Failed to copy");
      });
  };
  const handleExportToLocalStorage = (uuid: string) => {
    if (!snapshot) {
      toast.error("No captured image available");
      return;
    }

    // Save map image
    localStorage.setItem(`surveymaster_map_snapshot_${uuid}`, snapshot);
    dispatch(
      setMapSnapshot({
        uuid: String(uuid),
        snapshot,
        captureTime: new Date().toISOString(),
        captureDimensions: captureDimensions,
        coordinates: { lat, lng, zoom },
      }),
    );

    // Save map coordinates + address
    localStorage.setItem(
      `surveymaster_map_coords_${uuid}`,
      JSON.stringify({
        lat,
        lng,
        zoom,
        address,
        timestamp: new Date().toISOString(),
      }),
    );

    // NOW send everything to About Policy
    onMapImageUpdate?.(snapshot, mapImageUuid ?? undefined, lat, lng, address);

    toast.success("Map exported to report");
  };
  const deletePreviousMapImage = async (uuid: string) => {
    try {
      await axios.post(
        `${API_BASE_URL}/restore/deleteFileByReferenceNoAndUid`,
        null,
        {
          params: {
            uuid: uuid,
            referenceNo,
            uploadType: "images",
          },
        },
      );
    } catch (error) {}
  };
  const uploadMapSnapshotToServer = async (dataUrl: string) => {
    try {
      setCaptureStatus("capturing");
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], `map_${Date.now()}.jpg`, {
        type: "image/jpeg",
      });
      const formData = new FormData();
      formData.append("file", file);
      formData.append("referenceNo", referenceNo);
      formData.append("uploadType", "images");
      const response = await axios.post(
        `${API_BASE_URL}/restore/uploadFile`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      );
      if (response.data?.uuid) {
        const uuid = response.data.uuid;
        const fileType = "jpg";
        const name = uuid.substring(0, uuid.lastIndexOf("."));
        const ext = uuid.substring(uuid.lastIndexOf("."));
        const mapUuid = `${name}_map${ext}`;
        // if (onMapImageUpdate) {
        //   onMapImageUpdate(dataUrl, undefined, lat, lng, address);
        // }
        if (previousMapUuid) {
          await deletePreviousMapImage(previousMapUuid);
        }
        setPreviousMapUuid(uuid);
        setMapImageUuid(mapUuid);
        await submitMapDocument(uuid, fileType);
      }
    } catch (error) {}
  };
  const submitMapDocument = async (uuid: string, fileType: string) => {
    try {
      const name = uuid.substring(0, uuid.lastIndexOf("."));
      const ext = uuid.substring(uuid.lastIndexOf("."));
      const payload = {
        vehicleNumber: effectiveVehicleNumber,
        insurenceGenId: Number(cattleintimationgenid),
        referenceNo: referenceNo,
        companyGenId: effectiveCompanyGenId,
        applicationType: "cattle",
        images: [
          {
            imgUuid: uuid,
            imgName: `${name}_map${ext}`,
            imgType: fileType,
            imgUploadTime: new Date().toISOString(),
            imgTime: new Date().toISOString(),
          },
        ],
        video: [],
        documents: [],
        action: "submit",
      };
      await axios.post(
        `${API_BASE_URL}/surveyWizad/finalDocumentSubmission`,
        payload,
      );
      fetchMapImageFromFinalDocument();
    } catch (error) {}
  };
  const fetchMapImageFromFinalDocument = async () => {
    try {
      console.log("Step 1: Calling finalDocumentView API");

      const response = await axios.get(
        `${API_BASE_URL}/surveyWizad/finalDocumentView`,
        {
          params: {
            companyGenId: effectiveCompanyGenId,
            insurenceGenId: cattleintimationgenid,
            vehicleNumber: effectiveVehicleNumber,
            requestFor: "images",
          },
        },
      );

      const images = Array.isArray(response.data?.data)
        ? response.data.data
        : response.data?.data?.images || [];
      console.log("FULL IMAGE OBJECTS:", JSON.stringify(images, null, 2));

      if (!images || images.length === 0) {
        console.log("❌ No images found");
        return;
      }

      console.log("Step 2: Total images:", images.length);

      // ✅ FILTER ONLY _map IMAGES
      const mapImages = images.filter(
        (img: any) =>
          img.docName && img.docName.toLowerCase().includes("_map"),
      );

      if (mapImages.length === 0) {
        console.log("❌ No map images found");
        return;
      }

      // ✅ GET LATEST IMAGE
      const latestImage = mapImages.sort(
        (a: any, b: any) =>
          new Date(b.docUploadTime).getTime() -
          new Date(a.docUploadTime).getTime(),
      )[0];

      console.log("Step 3: Latest map image:", latestImage);

      const uuid = latestImage.docUuid;

      console.log("Step 4: Fetching file with UUID:", uuid);

      const fileResponse = await axios.get(
        `${API_BASE_URL}/restore/getFileByReferenceNoAndUid`,
        {
          params: {
            uuid: uuid,
            referenceNo: referenceNo,
            uploadType: "images",
          },
        },
      );

      const base64Data = fileResponse.data?.data?.base64Data;

      if (base64Data) {
        const image = `data:image/jpeg;base64,${base64Data}`;

        setSnapshot(image);
        setMapImageUuid(uuid);
        setPreviousMapUuid(uuid);

        // optional callback
        if (onMapImageUpdate) {
          onMapImageUpdate(image, uuid, lat, lng, address);
        }

        console.log("✅ Map image loaded successfully");
      } else {
        console.log("❌ No base64 data received");
      }
    } catch (error) {
      console.error("❌ Error fetching map image:", error);
    }
  };
  useEffect(() => {
    if (!referenceNo || !effectiveVehicleNumber || !effectiveCompanyGenId)
      return;

    fetchMapImageFromFinalDocument();
  }, [referenceNo, effectiveVehicleNumber, effectiveCompanyGenId]);
  const codeSnippet = `// Import the captured map image
const mapImage = localStorage.getItem(\`surveymaster_map_snapshot_\${uuid}\`);
const coords = JSON.parse(
  localStorage.getItem(\`surveymaster_map_coords_\${uuid}\`) || '{}'
);

// Use in your component
<img 
  src={mapImage} 
  alt="Location Map"
  style={{ width: '100%', aspectRatio: '5/3' }}
/>`;
  const handleCopyCode = () => {
    navigator.clipboard
      .writeText(codeSnippet)
      .then(() => toast.success("Code copied to clipboard!"))
      .catch(() => toast.error("Failed to copy"));
  };
  const handleToggleCoordinateLock = async () => {
    if (coordsLocked) {
      setCoordsLocked(false);
      toast.info("Coordinates unlocked - You can now edit");
    } else {
      try {
        console.log("Address before save:", address);
        await saveCoordinates(); // save new coordinate
        localStorage.setItem(
          `surveymaster_map_coords_${uuid}`,
          JSON.stringify({
            lat,
            lng,
            zoom,
            timestamp: new Date().toISOString(),
          }),
        );
        setCoordsLocked(true);
        toast.success("Coordinates saved and locked");
      } catch (error) {
        toast.error("Failed to save coordinates");
      }
    }
  };
  const baseLayerOptions = [
    {
      id: "osm",
      name: "Street",
      icon: MapIcon,
      gradient: "from-blue-500 to-blue-600",
    },
    {
      id: "googleRoad",
      name: "Google",
      icon: MapIcon,
      gradient: "from-green-500 to-green-600",
    },
    {
      id: "googleSat",
      name: "Satellite",
      icon: Satellite,
      gradient: "from-purple-500 to-purple-600",
    },
    {
      id: "esri",
      name: "ESRI",
      icon: Satellite,
      gradient: "from-orange-500 to-orange-600",
    },
  ];
  return (
    <div className="fixed inset-0 z-50 bg-white overflow-auto">
      <div
        className={`min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 ${isFullscreen ? "p-0" : "p-2 sm:p-4 md:p-5 lg:p-6"} overflow-x-hidden`}
      >
        <div
          className={`mx-auto ${isFullscreen ? "max-w-full" : "max-w-[1800px]"}`}
        >
          <div
            className={`grid gap-4 sm:gap-6 ${isFullscreen ? "grid-cols-1" : showA4Preview ? "md:grid-cols-[1fr_320px] lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_400px_400px]" : "md:grid-cols-[1fr_320px] lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_400px]"}`}
          >
            <Card
              className={`overflow-hidden border-0 shadow-2xl ${isFullscreen ? "fixed inset-0 z-50 rounded-none" : "rounded-2xl sm:rounded-3xl"}`}
            >
              <CardHeader className="border-b bg-gradient-to-r from-white via-slate-50 to-white p-4 sm:p-5 md:p-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="rounded-lg sm:rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 p-2 sm:p-2.5 md:p-3 shadow-lg">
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
                      className="hover:scale-110 hover:shadow-lg transition-all duration-300 hover:bg-blue-50 hover:border-blue-300 h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10"
                    >
                      <Navigation className="h-3 w-3 sm:h-4 sm:w-4" />
                    </Button>
                    {!isFullscreen && (
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setShowA4Preview(!showA4Preview)}
                        className="hover:scale-110 transition-all duration-300 hover:bg-purple-50 hover:border-purple-300 h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10"
                        title="Toggle A4 Report Preview"
                      >
                        <FileText className="h-3 w-3 sm:h-4 sm:w-4" />
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setIsFullscreen(!isFullscreen)}
                      className="hover:scale-110 transition-all duration-300 h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10"
                      title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                    >
                      {isFullscreen ? (
                        <Minimize className="h-3 w-3 sm:h-4 sm:w-4" />
                      ) : (
                        <Expand className="h-3 w-3 sm:h-4 sm:w-4" />
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={onClose}
                      className="hover:scale-110 transition-all duration-300 hover:bg-red-50 hover:border-red-300 h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10"
                      title="Close Map"
                    >
                      <X className="h-3 w-3 sm:h-4 sm:w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-5 md:p-6 space-y-4 sm:space-y-5">
                <div className="space-y-4 p-4 sm:p-4 md:p-5 bg-gradient-to-br from-slate-50 via-blue-50/50 to-slate-50 rounded-2xl border-2 border-blue-100 shadow-inner">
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
                        onChange={(e) =>
                          !coordsLocked &&
                          setLat(parseFloat(e.target.value) || 0)
                        }
                        disabled={coordsLocked}
                        className="h-9 sm:h-10 coordinate-input bg-white shadow-sm border-slate-200 focus:border-blue-400 focus:ring-blue-200 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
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
                        onChange={(e) =>
                          !coordsLocked &&
                          setLng(parseFloat(e.target.value) || 0)
                        }
                        disabled={coordsLocked}
                        className="h-9 sm:h-10 coordinate-input bg-white shadow-sm border-slate-200 focus:border-blue-400 focus:ring-blue-200 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
                        placeholder="Enter longitude"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:flex md:flex-wrap md:justify-start">
                    <Button
                      onClick={handleToggleCoordinateLock}
                      variant={coordsLocked ? "default" : "outline"}
                      className={`${
                        coordsLocked
                          ? "bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white"
                          : "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
                      } shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 md:min-w-[100px] h-9 sm:h-10`}
                      title={
                        coordsLocked
                          ? "Click to unlock and edit coordinates"
                          : "Click to save and lock coordinates"
                      }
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
                      className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed md:min-w-[100px] h-9 sm:h-10"
                    >
                      <MapPin className="mr-2 h-4 w-4" />
                      Show
                    </Button>
                    <Button
                      onClick={handleSetLocation}
                      disabled={coordsLocked}
                      className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed md:min-w-[120px] h-9 sm:h-10"
                    >
                      <MapPin className="mr-2 h-4 w-4" />
                      Set Center
                    </Button>
                  </div>
                </div>
                {coordsLocked && (
                  <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-orange-50 to-red-50 border-2 border-orange-200 rounded-2xl shadow-md animate-in fade-in duration-300">
                    <Lock className="h-5 w-5 text-orange-600 flex-shrink-0" />
                    <div className="flex-1">
                      <p
                        className="text-orange-900 font-medium"
                        style={{ fontSize: "14px" }}
                      >
                        Coordinates Locked
                      </p>
                      <p
                        className="text-orange-700"
                        style={{ fontSize: "12px" }}
                      >
                        Values are protected from accidental changes. Click
                        "Edit" to modify.
                      </p>
                    </div>
                    <Badge className="bg-orange-100 text-orange-700 border border-orange-300">
                      <Lock className="h-3 w-3" />
                    </Badge>
                  </div>
                )}
                <div className="space-y-3">
                  <Label className="flex items-center gap-2 text-slate-700">
                    <Layers className="h-4 w-4 text-blue-600" />
                    Map Layer Selection
                  </Label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 md:gap-3">
                    {baseLayerOptions.map((option) => {
                      const Icon = option.icon;
                      const isActive = baseLayer === option.id;
                      return (
                        <button
                          key={option.id}
                          onClick={() => setBaseLayer(option.id as BaseLayer)}
                          className={`group relative flex flex-col items-center gap-1.5 sm:gap-2.5 rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-5 transition-all duration-300 ${
                            isActive
                              ? `bg-gradient-to-br ${option.gradient} text-white shadow-lg md:shadow-xl md:scale-105`
                              : "bg-white hover:bg-slate-50 text-slate-700 border-2 border-slate-200 hover:border-blue-300 hover:shadow-md md:hover:shadow-lg md:hover:scale-105"
                          }`}
                        >
                          <Icon
                            className={`h-5 w-5 sm:h-6 sm:w-6 md:h-7 md:w-7 transition-transform duration-300 ${isActive ? "scale-110" : "group-hover:scale-110"}`}
                          />
                          <span className="font-semibold text-xs sm:text-sm md:text-base">
                            {option.name}
                          </span>
                          {isActive && (
                            <Check className="absolute top-1.5 right-1.5 h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 animate-in zoom-in duration-300" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="relative overflow-hidden rounded-xl sm:rounded-2xl border-2 sm:border-4 border-slate-200 shadow-2xl hover:shadow-3xl transition-shadow duration-300">
                  <div ref={mapRef} className="h-[400px] sm:h-[500px] w-full" />
                  {showCaptureGuide && (
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                      <div
                        className="border-4 border-dashed border-blue-500 bg-blue-500/5 rounded-xl"
                        style={{
                          aspectRatio: "5/3",
                          maxWidth: "90%",
                          maxHeight: "90%",
                        }}
                      >
                        <div className="absolute top-2 left-2 bg-blue-600 text-white px-3 py-1 rounded-lg text-xs font-medium shadow-lg">
                          5:3 Capture Area
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-3 sm:gap-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-slate-50 via-blue-50/50 to-slate-50 p-4 sm:p-5 border-2 border-blue-100 shadow-inner">
                  <MapIcon className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 flex-shrink-0" />
                  <span className="text-slate-700 font-medium text-xs sm:text-sm whitespace-nowrap">
                    Zoom Level
                  </span>
                  <Slider
                    value={[zoom]}
                    onValueChange={(value: number[]) => setZoom(value[0])}
                    min={MIN_ZOOM}
                    max={MAX_ZOOM}
                    step={1}
                    className="flex-1"
                  />
                  <Badge
                    variant="secondary"
                    className="min-w-[50px] sm:min-w-[60px] justify-center bg-blue-100 text-blue-700 border border-blue-200 shadow-sm"
                  >
                    {zoom}
                  </Badge>
                </div>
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
                      className={`transition-all duration-300 text-sm sm:text-base ${showCaptureGuide ? "bg-blue-600 hover:bg-blue-700" : "hover:bg-blue-50 hover:border-blue-300"}`}
                      title="Toggle capture area guide"
                      size="sm"
                    >
                      <Layers className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                      {showCaptureGuide ? "Hide" : "Show"}
                    </Button>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <span
                      style={{ fontSize: "11px" }}
                      className="sm:text-xs font-medium"
                    >
                      Updated: {lastUpdate}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
            {!isFullscreen && (
              <aside className="flex flex-col gap-6 md:max-h-[calc(100vh-8rem)] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100 pb-10">
                <Card className="overflow-hidden border-0 shadow-2xl rounded-3xl hover:shadow-3xl transition-shadow duration-300 shrink-0">
                  <CardHeader className="border-b bg-gradient-to-r from-white via-slate-50 to-white p-5 md:p-6">
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-3">
                        <div className="rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 p-3 shadow-lg">
                          <Camera className="h-5 w-5 text-white" />
                        </div>
                        <span>Captured Preview</span>
                      </CardTitle>
                      <Badge
                        variant={
                          captureStatus === "captured" ? "default" : "secondary"
                        }
                        className={`${
                          captureStatus === "captured"
                            ? "bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-md"
                            : captureStatus === "capturing"
                              ? "bg-red-100 text-red-800 border border-red-200"
                              : "bg-slate-200 text-slate-700"
                        } animate-in zoom-in duration-300`}
                      >
                        {captureStatus === "captured"
                          ? "✓ Captured"
                          : captureStatus === "capturing"
                            ? "Capturing..."
                            : "Not Captured"}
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
                          <p
                            style={{ fontSize: "15px" }}
                            className="font-medium"
                          >
                            Click "Capture Map" to preview
                          </p>
                          <p style={{ fontSize: "13px" }} className="mt-2">
                            Perfect 5:3 Ratio for A4 Reports
                          </p>
                        </div>
                      )}
                    </div>
                    {snapshot && (
                      <>
                        <div className="grid grid-cols-2 gap-3 text-center">
                          <div className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 p-4 border border-blue-200 shadow-sm hover:shadow-md transition-shadow duration-300">
                            <p
                              className="text-slate-500"
                              style={{ fontSize: "11px" }}
                            >
                              Captured
                            </p>
                            <p
                              style={{ fontSize: "13px" }}
                              className="mt-1 font-medium text-slate-700"
                            >
                              {captureTime}
                            </p>
                          </div>
                          <div className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 p-4 border border-blue-200 shadow-sm hover:shadow-md transition-shadow duration-300">
                            <p
                              className="text-slate-500"
                              style={{ fontSize: "11px" }}
                            >
                              Dimensions
                            </p>
                            <p
                              style={{ fontSize: "13px" }}
                              className="mt-1 font-medium text-slate-700"
                            >
                              {captureDimensions}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <Button
                            onClick={() =>
                              handleExportToLocalStorage(
                                String(cattleintimationgenid),
                              )
                            }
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
                <Card className="overflow-hidden border-0 shadow-2xl rounded-3xl hover:shadow-3xl transition-shadow duration-300 shrink-0">
                  <Tabs defaultValue="details" className="w-full">
                    <CardHeader className="border-b bg-gradient-to-r from-white via-slate-50 to-white p-4 sm:p-5 md:p-6 pb-3 sm:pb-4">
                      <TabsList className="grid w-full grid-cols-2 bg-slate-100 p-1 rounded-xl">
                        <TabsTrigger
                          value="details"
                          className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md transition-all duration-300"
                        >
                          Details
                        </TabsTrigger>
                        <TabsTrigger
                          value="history"
                          className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md transition-all duration-300"
                        >
                          History
                        </TabsTrigger>
                      </TabsList>
                    </CardHeader>
                    <CardContent className="p-4 sm:p-5 md:p-6">
                      <TabsContent value="details" className="mt-0 space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="col-span-2 rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 p-4 border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300">
                            <p
                              className="text-slate-500 flex items-center gap-1"
                              style={{ fontSize: "12px" }}
                            >
                              📍 Address
                            </p>

                            <p className="mt-2 text-slate-700 text-sm leading-6 break-words">
                              {address}
                            </p>
                          </div>
                          <div className="rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 p-4 border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105">
                            <p
                              className="text-slate-500"
                              style={{ fontSize: "11px" }}
                            >
                              Zoom Level
                            </p>
                            <p
                              style={{ fontSize: "14px" }}
                              className="mt-1 font-medium text-slate-700"
                            >
                              {zoom}
                            </p>
                          </div>
                          <div className="rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 p-4 border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105">
                            <p
                              className="text-slate-500"
                              style={{ fontSize: "11px" }}
                            >
                              Updated
                            </p>
                            <p
                              style={{ fontSize: "14px" }}
                              className="mt-1 font-medium text-slate-700"
                            >
                              {lastUpdate}
                            </p>
                          </div>
                        </div>
                        <div className="rounded-xl border-l-4 border-blue-600 bg-gradient-to-r from-blue-50 to-blue-100/50 p-4 shadow-sm">
                          <p
                            className="text-blue-700 flex items-center gap-2"
                            style={{ fontSize: "13px" }}
                          >
                            <MapPin className="h-4 w-4" />
                            <span className="font-medium">
                              Drag marker to adjust location
                            </span>
                          </p>
                        </div>
                      </TabsContent>
                      <TabsContent value="history" className="mt-0">
                        <div className="space-y-2 max-h-[320px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100">
                          {locationHistory.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-10 text-slate-400">
                              <RotateCcw className="h-12 w-12 mb-3 opacity-50 animate-pulse" />
                              <p
                                style={{ fontSize: "14px" }}
                                className="font-medium"
                              >
                                No history yet
                              </p>
                            </div>
                          ) : (
                            locationHistory.map((item, index) => (
                              <div
                                key={index}
                                className="flex items-center justify-between rounded-xl border-2 border-slate-200 bg-gradient-to-r from-slate-50 to-white p-4 transition-all duration-300 hover:bg-gradient-to-r hover:from-blue-50 hover:to-white hover:border-blue-300 hover:shadow-md hover:scale-105"
                              >
                                <div>
                                  <p
                                    style={{ fontSize: "13px" }}
                                    className="font-medium text-slate-700"
                                  >
                                    {item.lat.toFixed(6)}, {item.lng.toFixed(6)}
                                  </p>
                                  <p
                                    className="text-slate-500"
                                    style={{ fontSize: "11px" }}
                                  >
                                    {item.time}
                                  </p>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setLat(item.lat);
                                    setLng(item.lng);
                                    toast.success("Location restored");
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
                <Collapsible
                  open={showCodeSnippet}
                  onOpenChange={setShowCodeSnippet}
                >
                  <Card className="overflow-hidden border-0 shadow-2xl rounded-3xl hover:shadow-3xl transition-shadow duration-300 shrink-0">
                    <CollapsibleTrigger asChild>
                      <CardHeader className="border-b bg-gradient-to-r from-white via-slate-50 to-white p-5 md:p-6 cursor-pointer hover:bg-slate-100 transition-colors">
                        <div className="flex items-center justify-between">
                          <CardTitle className="flex items-center gap-3">
                            <div className="rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 p-2.5 md:p-3 shadow-lg">
                              <Code2 className="h-5 w-5 text-white" />
                            </div>
                            <span className="text-sm sm:text-base">
                              Image Transport Code
                            </span>
                          </CardTitle>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant="secondary"
                              className="bg-purple-100 text-purple-700 text-[10px] sm:text-xs"
                            >
                              {showCodeSnippet ? "Hide" : "Show"}
                            </Badge>
                            {showCodeSnippet ? (
                              <ChevronUp className="h-4 w-4 sm:h-5 sm:w-5 text-slate-500" />
                            ) : (
                              <ChevronDown className="h-4 w-4 sm:h-5 sm:w-5 text-slate-500" />
                            )}
                          </div>
                        </div>
                      </CardHeader>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <CardContent className="p-0">
                        <div className="relative group">
                          <pre
                            className="overflow-x-auto bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-slate-100 hover:from-slate-800 hover:to-slate-700 transition-all duration-300"
                            style={{ fontSize: "12px", lineHeight: "1.7" }}
                          >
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
                              <p
                                className="text-purple-900 font-medium"
                                style={{ fontSize: "13px" }}
                              >
                                Copy this code to transport your map image
                                anywhere
                              </p>
                              <p
                                className="mt-1 text-purple-700"
                                style={{ fontSize: "12px" }}
                              >
                                Image is stored in localStorage with perfect 5:3
                                aspect ratio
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
          {!isFullscreen && (
            <footer className="mt-8 pt-6 border-t border-slate-200">
              <div className="flex items-center justify-between text-slate-500">
                <p style={{ fontSize: "13px" }}>
                  © 2025 Professional Mapping Tool
                </p>
                <p
                  style={{ fontSize: "13px" }}
                  className="flex items-center gap-2"
                >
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

export default MapPageNew;
