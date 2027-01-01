import React, { createContext, useContext, useRef, useCallback, ReactNode } from 'react';

export interface SectionApi {
  open: () => void;
  close: () => void;
  isOpen: () => boolean;
}

interface SectionRegistryValue {
  register: (domId: string, refObj: SectionApi | null) => void;
  openSection: (domId: string) => void;
  expandAll: () => boolean;
  jumpToField: (fid: string, domId?: string | null) => void;
}

const RegistryCtx = createContext<SectionRegistryValue | null>(null);

export function SectionRegistryProvider({ children }: { children: ReactNode }) {
  const refs = useRef<Record<string, SectionApi>>({});

  const register = useCallback((domId: string, refObj: SectionApi | null) => {
    if (refObj) refs.current[domId] = refObj;
    else delete refs.current[domId];
  }, []);

  const openSection = useCallback((domId: string) => {
    const r = refs.current[domId];
    if (r) r.open();
  }, []);

  const expandAll = useCallback(() => {
    const all = Object.values(refs.current);
    const allOpen = all.length > 0 && all.every(r => r.isOpen());
    all.forEach(r => (allOpen ? r.close() : r.open()));
    return !allOpen; // returns new "all expanded" state
  }, []);

  const jumpToField = useCallback((fid: string, domId?: string | null) => {
    if (domId) openSection(domId);
    setTimeout(() => {
      const wrap = document.getElementById('fieldwrap-' + fid);
      if (!wrap) return;
      wrap.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      wrap.classList.add('field-flash');
      setTimeout(() => wrap.classList.remove('field-flash'), 1600);
    }, 220);
  }, [openSection]);

  return (
    <RegistryCtx.Provider value={{ register, openSection, expandAll, jumpToField }}>
      {children}
    </RegistryCtx.Provider>
  );
}

export function useSectionRegistry(): SectionRegistryValue {
  const ctx = useContext(RegistryCtx);
  if (!ctx) throw new Error('useSectionRegistry must be used within SectionRegistryProvider');
  return ctx;
}

