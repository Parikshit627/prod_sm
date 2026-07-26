import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from './store';

// Use throughout your app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = () => {
  console.log('[Redux - hooks.ts] useAppDispatch hook called');
  return useDispatch<AppDispatch>();
};

export const useAppSelector: TypedUseSelectorHook<RootState> = (selector) => {
  console.log('[Redux - hooks.ts] useAppSelector hook called');
  return useSelector(selector);
};
