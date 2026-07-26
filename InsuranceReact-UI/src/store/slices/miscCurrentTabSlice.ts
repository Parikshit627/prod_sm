import { createSlice, PayloadAction } from '@reduxjs/toolkit';

/**
 * Redux slice to track the current active tab in MiscTabBar
 * - Stores the current tab name when user is on the MISC survey pages
 * - Sets to null when user navigates away from MISC pages
 */

interface MiscCurrentTabState {
  currentTab: string | null;
}

const initialState: MiscCurrentTabState = {
  currentTab: null,
};

const miscCurrentTabSlice = createSlice({
  name: 'miscCurrentTab',
  initialState,
  reducers: {
    /**
     * Sets the current active tab
     * @param state - Current state
     * @param action - Payload containing the tab name
     */
    setMiscCurrentTab: (state, action: PayloadAction<string>) => {
      console.log('[miscCurrentTabSlice] Setting current tab to:', action.payload);
      state.currentTab = action.payload;
    },

    /**
     * Clears the current tab (sets to null)
     * Called when user navigates away from MISC pages
     */
    clearMiscCurrentTab: (state) => {
      console.log('[miscCurrentTabSlice] Clearing current tab (setting to null)');
      state.currentTab = null;
    },
  },
});

export const { setMiscCurrentTab, clearMiscCurrentTab } = miscCurrentTabSlice.actions;
export default miscCurrentTabSlice.reducer;
