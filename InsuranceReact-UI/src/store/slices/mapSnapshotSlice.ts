import { createSlice, PayloadAction } from '@reduxjs/toolkit';

console.log('[Redux - mapSnapshotSlice.ts] Initializing map snapshot slice');

interface Coordinates {
  lat: number;
  lng: number;
  zoom: number;
}

interface MapSnapshotData {
  snapshot: string;
  captureTime: string;
  captureDimensions: string;
  coordinates: Coordinates;
}

interface MapSnapshotState {
  snapshots: Record<string, MapSnapshotData>;
}

const initialState: MapSnapshotState = {
  snapshots: {},
};

const mapSnapshotSlice = createSlice({
  name: 'mapSnapshot',
  initialState,
  reducers: {

    setMapSnapshot: (
      state,
      action: PayloadAction<{
        uuid: string;
        snapshot: string;
        captureTime: string;
        captureDimensions: string;
        coordinates: Coordinates;
      }>
    ) => {

      const { uuid, snapshot, captureTime, captureDimensions, coordinates } =
        action.payload;

      console.log('[Redux - mapSnapshotSlice] Saving snapshot for UUID:', uuid);

      state.snapshots[uuid] = {
        snapshot,
        captureTime,
        captureDimensions,
        coordinates,
      };
    },

    updateCoordinates: (
      state,
      action: PayloadAction<{
        uuid: string;
        lat: number;
        lng: number;
      }>
    ) => {

      const { uuid, lat, lng } = action.payload;

      console.log('[Redux - mapSnapshotSlice] Updating coordinates for UUID:', uuid);

      if (state.snapshots[uuid]) {
        state.snapshots[uuid].coordinates = {
          ...state.snapshots[uuid].coordinates,
          lat,
          lng,
        };
      }
    },

    clearMapSnapshot: (
      state,
      action: PayloadAction<{ uuid: string }>
    ) => {

      const { uuid } = action.payload;

      console.log('[Redux - mapSnapshotSlice] Clearing snapshot for UUID:', uuid);

      delete state.snapshots[uuid];
    },
  },
});

export const {
  setMapSnapshot,
  updateCoordinates,
  clearMapSnapshot,
} = mapSnapshotSlice.actions;

export default mapSnapshotSlice.reducer;

console.log('[Redux - mapSnapshotSlice.ts] Map snapshot slice initialized successfully');