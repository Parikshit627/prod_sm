import { RootState } from '../store';

/**
 * Selector to get the current active tab in MiscTabBar
 * Returns the tab name or null if user is not on MISC pages
 */
export const selectMiscCurrentTab = (state: RootState): string | null => {
  return state.miscCurrentTab.currentTab;
};
