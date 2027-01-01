import React, { useEffect, useRef, useState, ReactNode } from 'react';
import { useSectionRegistry } from '../context/SectionRegistryContext';

export interface RingInfo {
  state: 'done' | 'partial' | 'empty';
  text: string;
}

interface AccordionItemProps {
  domId: string;
  idxLabel: string | number;
  title: string;
  badge?: string;
  ring: RingInfo;
  fraction: string;
  complete: boolean;
  psGate?: boolean;
  defaultOpen?: boolean;
  children: ReactNode;
  forceOpen?: boolean;
  locked?: boolean;
}

export default function AccordionItem({ domId, idxLabel, title, badge, ring, fraction, complete, psGate, defaultOpen, children, forceOpen, locked }: AccordionItemProps) {
  const [open, setOpen] = useState(!!defaultOpen);
  const { register } = useSectionRegistry();
  const openRef = useRef(open);
  openRef.current = open;
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    register(domId, {
      open: () => setOpen(true),
      close: () => setOpen(false),
      isOpen: () => openRef.current,
    });
    return () => register(domId, null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [domId]);

  // `inert` isn't a typed React DOM prop yet on the React 18 typings — set the real DOM
  // property directly so the browser still gets the actual behaviour.
  useEffect(() => {
    if (bodyRef.current) (bodyRef.current as any).inert = !!locked;
  }, [locked]);

  const isOpen = forceOpen || open;

  return (
    <div className={`accordion-item${psGate ? ' ps-gate' : ''}${isOpen ? ' open' : ''}${complete ? ' complete' : ''}`} id={`acc-${domId}`}>
      <div className="accordion-header" onClick={() => setOpen(o => !o)}>
        <div className={`completion-ring${ring.state === 'done' ? ' done' : ring.state === 'partial' ? ' partial' : ''}`}>{ring.text}</div>
        <div className="section-title">
          {badge && <span className="interview-order-badge">{badge}</span>}
          <span className="section-num">{idxLabel}</span>
          {title}
        </div>
        <div className="section-fraction">{fraction}</div>
        <div className="chevron">⌄</div>
      </div>
      <div ref={bodyRef} className={`accordion-body${locked ? ' locked-body' : ''}`}>{children}</div>
    </div>
  );
}

