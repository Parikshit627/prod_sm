import React from 'react';
import AccordionItem, { RingInfo } from './AccordionItem';
import Field from './Field';
import { sectionCompletion } from '../utils/logic';
import { useSurveyState } from '../context/SurveyContext';
import type { FieldDef } from '../types';

interface SectionProps {
  domId: string;
  idxLabel: string | number;
  title: string;
  fields: FieldDef[];
  badge?: string;
  defaultOpen?: boolean;
}

export default function Section({ domId, idxLabel, title, fields, badge, defaultOpen }: SectionProps) {
  const { answers, submitted } = useSurveyState();
  const c = sectionCompletion(fields, answers);
  const ringState: RingInfo['state'] = c.total > 0 && c.filled === c.total ? 'done' : (c.filled > 0 ? 'partial' : 'empty');
  const ringText = ringState === 'done' ? '✓' : String(c.filled);

  return (
    <AccordionItem
      domId={domId}
      idxLabel={idxLabel}
      title={title}
      badge={badge}
      ring={{ state: ringState, text: ringText }}
      fraction={`${c.filled}/${c.total}`}
      complete={ringState === 'done'}
      defaultOpen={defaultOpen}
      locked={submitted}
    >
      <div className="fields-grid">
        {fields.map(f => <Field key={f.id} field={f} />)}
      </div>
    </AccordionItem>
  );
}
