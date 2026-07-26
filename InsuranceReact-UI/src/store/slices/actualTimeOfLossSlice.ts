import { createSlice, PayloadAction } from '@reduxjs/toolkit';

console.log('[Redux - actualTimeOfLossSlice.ts] Initializing actual time of loss slice');

interface ActualTimeOfLossState {
  actualTimeOfLoss: string | null;
  lossRevealedDate: string | null;
}

const initialState: ActualTimeOfLossState = {
  actualTimeOfLoss: null,
  lossRevealedDate: null,
};

const actualTimeOfLossSlice = createSlice({
  name: 'actualTimeOfLoss',
  initialState,
  reducers: {
    setActualTimeOfLoss: (state, action: PayloadAction<string>) => {
      console.log('[Redux - actualTimeOfLossSlice] Setting actual time of loss:', action.payload);
      state.actualTimeOfLoss = action.payload;
    },
    setLossRevealedDate: (state, action: PayloadAction<string>) => {
      console.log('[Redux - actualTimeOfLossSlice] Setting loss revealed date:', action.payload);
      state.lossRevealedDate = action.payload;
    },
    setLossData: (state, action: PayloadAction<{ actualTimeOfLoss?: string; lossRevealedDate?: string }>) => {
      console.log('[Redux - actualTimeOfLossSlice] Setting loss data:', action.payload);
      if (action.payload.actualTimeOfLoss !== undefined) {
        state.actualTimeOfLoss = action.payload.actualTimeOfLoss;
      }
      if (action.payload.lossRevealedDate !== undefined) {
        state.lossRevealedDate = action.payload.lossRevealedDate;
      }
    },
    clearActualTimeOfLoss: (state) => {
      console.log('[Redux - actualTimeOfLossSlice] Clearing actual time of loss');
      state.actualTimeOfLoss = null;
      state.lossRevealedDate = null;
    },
  },
});

export const { setActualTimeOfLoss, setLossRevealedDate, setLossData, clearActualTimeOfLoss } = actualTimeOfLossSlice.actions;
export default actualTimeOfLossSlice.reducer;

console.log('[Redux - actualTimeOfLossSlice.ts] Actual time of loss slice initialized successfully');