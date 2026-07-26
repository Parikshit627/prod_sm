/**
 * Department-specific nomenclature configuration
 * Defines photo names, document names, and category options based on department
 */

export type Department = 'Motor' | 'Miscellaneous' | 'Misc. (Livestock)' | 'Marine-Cargo' | 'Engineering' | 'Fire' | 'Others';

export type ItemCategory = 'spot' | 'ini' | 'int' | 'com';

export const CATEGORY_OPTIONS: { value: ItemCategory; label: string; color: string }[] = [
  { value: 'spot', label: 'Spot', color: 'bg-rose-600' },
  { value: 'ini', label: 'Ini', color: 'bg-blue-700' },
  { value: 'int', label: 'Int', color: 'bg-blue-700' },
  { value: 'com', label: 'Com', color: 'bg-blue-700' },
];

export interface NomenclatureConfig {
  photoNames: string[];
  documentNames: string[];
}

export const NOMENCLATURE_CONFIG: Record<Department, NomenclatureConfig> = {
  'Motor': {
    photoNames: [
      'Front',
      'Front Left',
      'Left',
      'Rear Left',
      'Back',
      'Interior',
      'Odometer',
      'Chassis',
      'Engine',
      'RC Book',
      'Windshield',
      'Dashboard',
      'Steering',
      'Seats',
      'Boot',
      'Others'
    ],
    documentNames: [
      'Insurance Policy',
      'Claim Form',
      'Estimate',
      'RC Book',
      'Driving Licence',
      'Permit',
      'Fitness',
      'Road Tax',
      'Affidavit',
      'KYC Documents',
      'Discharge/Satisfaction',
      'Repair Invoice',
      'Others'
    ]
  },
  'Miscellaneous': {
    photoNames: [
      'Front',
      'Front Left',
      'Left',
      'Rear Left',
      'Back',
      'Interior',
      'Tag Number',
      'Tag Destroyed',
      'Tag Video',
      'Damage Area',
      'General View',
      'Close-up',
      'Others'
    ],
    documentNames: [
      'Policy & annexures',
      'Health certificate',
      'Tag number',
      'Pre-inspection report',
      'Signed claim form',
      'Satisfaction / discharge',
      'Post-mortem report',
      'Valuation report',
      '5 witnesses + Aadhaar',
      'Authority confirmation',
      'Insured KYC',
      'Bank details',
      'Bank NOC (if financed)',
      'Other supporting docs'
    ]
  },
  'Misc. (Livestock)': {
    photoNames: [
      'Front',
      'Front Left',
      'Left',
      'Rear Left',
      'Back',
      'Full Body',
      'Tag Number',
      'Tag Destroyed',
      'Tag Video',
      'Damage Area',
      'General View',
      'Close-up',
      'Others'
    ],
    documentNames: [
      'Policy & annexures',
      'Health certificate',
      'Tag number',
      'Pre-inspection report',
      'Signed claim form',
      'Satisfaction / discharge',
      'Post-mortem report',
      'Valuation report',
      '5 witnesses + Aadhaar',
      'Authority confirmation',
      'Insured KYC',
      'Bank details',
      'Bank NOC (if financed)',
      'Other supporting docs'
    ]
  },
  'Marine-Cargo': {
    photoNames: [
      'Front',
      'Front Left',
      'Left',
      'Rear Left',
      'Back',
      'Damage',
      'Segregation',
      'Trans-shipment',
      'Video',
      'Others'
    ],
    documentNames: [
      'Policy & annexures',
      'Claim form (Signed)',
      'E-Way Bill',
      'GR / LR / Load challan',
      'Commercial invoice',
      'Packing list',
      'Carrier docs / Delivery order',
      'Customs / Shipping bill',
      'JIR (Joint Inspection)',
      'Claim bill',
      'Discharge voucher',
      'Video',
      'Others'
    ]
  },
  'Engineering': {
    photoNames: [
      'Front',
      'Left',
      'Right',
      'Back',
      'Top View',
      'Damage',
      'Serial Number',
      'Name Plate',
      'Close-up',
      'General View',
      'Video',
      'Others'
    ],
    documentNames: [
      'Policy & annexures',
      'Claim form',
      'Estimate',
      'Purchase invoice',
      'Installation cert',
      'Maintenance records',
      'Technical specs',
      'Inspection report',
      'Discharge voucher',
      'KYC Documents',
      'Others'
    ]
  },
  'Fire': {
    photoNames: [
      'Front',
      'Left',
      'Right',
      'Back',
      'Damage Area',
      'Fire Origin',
      'Debris',
      'General View',
      'Close-up',
      'Video',
      'Salvage',
      'Others'
    ],
    documentNames: [
      'Policy & annexures',
      'Claim form',
      'Fire Brigade Report',
      'Panchnama',
      'Police FIR',
      'Estimate',
      'Stock register',
      'Purchase invoices',
      'Salvage valuation',
      'Discharge voucher',
      'KYC Documents',
      'Others'
    ]
  },
  'Others': {
    photoNames: [
      'Front',
      'Left',
      'Right',
      'Back',
      'Damage',
      'General View',
      'Close-up',
      'Video',
      'Others'
    ],
    documentNames: [
      'Policy & annexures',
      'Claim form',
      'Estimate',
      'Supporting docs',
      'Discharge voucher',
      'KYC Documents',
      'Others'
    ]
  }
};

/**
 * Get nomenclature configuration for a specific department
 */
export function getNomenclature(department: Department): NomenclatureConfig {
  return NOMENCLATURE_CONFIG[department] || NOMENCLATURE_CONFIG['Others'];
}