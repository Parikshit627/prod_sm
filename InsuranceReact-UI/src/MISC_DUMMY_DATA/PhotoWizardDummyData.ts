/**
 * Photo Wizard Dummy Data
 * 
 * This file contains all dummy/test data used in the Photo Wizard application.
 * 
 * TODO: Database Integration
 * In production, this data will be:
 * 1. Loaded from backend API on component mount
 * 2. Filtered by claim ID or project ID
 * 3. Include metadata like upload date, file size, GPS coordinates
 * 4. Support pagination and lazy loading for large datasets
 * 
 * API Endpoints (Future):
 * - GET /api/claims/{claimId}/photos
 * - GET /api/claims/{claimId}/documents
 * 
 * Response Format:
 * { photos: GalleryItem[], total: number, page: number }
 */

import type { GalleryItem } from "../MiscModule/MIscPhotoWizard/types";

/**
 * Photo Gallery Dummy Data
 * 
 * Dummy vehicle photos for realistic testing
 * Categories: initial, intermediate, complete, spot
 * Source: Unsplash stock photos
 */
export const photoItems: GalleryItem[] = [
  {
    id: "photo-1",
    name: "Vehicle Front Damage",
    type: "photo",
    imageUrl:
      "https://images.unsplash.com/photo-1738238703655-4eef1ed13d01?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    category: "initial",
    source: "api",
  },
  {
    id: "photo-2",
    name: "Interior Dashboard",
    type: "photo",
    imageUrl:
      "https://images.unsplash.com/photo-1648799833118-c989da6907d7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    category: "initial",
    source: "api",
  },
  {
    id: "photo-3",
    name: "Rear Bumper",
    type: "photo",
    imageUrl:
      "https://images.unsplash.com/photo-1571520723876-312a417482fd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    category: "initial",
    source: "api",
  },
  {
    id: "photo-4",
    name: "Side Panel",
    type: "photo",
    imageUrl:
      "https://images.unsplash.com/photo-1729513408129-d9f295f09a3c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    category: "initial",
    source: "api",
  },
  {
    id: "photo-5",
    name: "Tire Condition",
    type: "photo",
    imageUrl:
      "https://images.unsplash.com/photo-1580053852056-f3992ab1e5e5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    category: "intermediate",
    source: "api",
  },
  {
    id: "photo-6",
    name: "Windshield",
    type: "photo",
    imageUrl:
      "https://images.unsplash.com/photo-1651084296894-105edab05b26?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    category: "intermediate",
    source: "api",
  },
  {
    id: "photo-7",
    name: "Engine Bay",
    type: "photo",
    imageUrl:
      "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    category: "intermediate",
    source: "api",
  },
  {
    id: "photo-8",
    name: "Headlight Damage",
    type: "photo",
    imageUrl:
      "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    category: "complete",
    source: "api",
  },
  {
    id: "photo-9",
    name: "Door Panel",
    type: "photo",
    imageUrl:
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    category: "complete",
    source: "api",
  },
  {
    id: "photo-10",
    name: "Trunk Area",
    type: "photo",
    imageUrl:
      "https://images.unsplash.com/photo-1583121274602-3e2820c69888?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    category: "complete",
    source: "api",
  },
  {
    id: "photo-11",
    name: "Rear View",
    type: "photo",
    imageUrl:
      "https://images.unsplash.com/photo-1614200187524-dc4b892acf16?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    category: "spot",
    source: "api",
  },
  {
    id: "photo-12",
    name: "Side Mirror",
    type: "photo",
    imageUrl:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    category: "spot",
    source: "api",
  },
  {
    id: "photo-13",
    name: "Wheel Rim",
    type: "photo",
    imageUrl:
      "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    category: "spot",
    source: "api",
  },
  {
    id: "photo-14",
    name: "Interior Seats",
    type: "photo",
    imageUrl:
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    category: "spot",
    source: "api",
  },
  {
    id: "photo-15",
    name: "Odometer Reading",
    type: "photo",
    imageUrl:
      "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    category: "initial",
    source: "api",
  },
  {
    id: "photo-16",
    name: "VIN Number Plate",
    type: "photo",
    imageUrl:
      "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    category: "initial",
    source: "api",
  },
  {
    id: "photo-17",
    name: "License Plate",
    type: "photo",
    imageUrl:
      "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    category: "initial",
    source: "api",
  },
  {
    id: "photo-18",
    name: "Overall Front View",
    type: "photo",
    imageUrl:
      "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    category: "intermediate",
    source: "api",
  },
];

/**
 * Document Gallery Dummy Data
 * 
 * Dummy insurance/vehicle documents for testing
 * Document types commonly used in insurance claims
 */
export const documentItems: GalleryItem[] = [
  {
    id: "doc-1",
    name: "RC Book",
    type: "document",
    source: "api",
    documentType: "RC Book",
  },
  {
    id: "doc-2",
    name: "Driving License",
    type: "document",
    source: "api",
    documentType: "Driving License",
  },
  {
    id: "doc-3",
    name: "Insurance",
    type: "document",
    source: "api",
    documentType: "Insurance",
  },
  {
    id: "doc-4",
    name: "Pollution",
    type: "document",
    source: "api",
    documentType: "Pollution",
  },
  {
    id: "doc-5",
    name: "Claim Form",
    type: "document",
    source: "api",
    documentType: "Claim Form",
  },
  {
    id: "doc-6",
    name: "Estimate",
    type: "document",
    source: "api",
    documentType: "Estimate",
  },
  {
    id: "doc-7",
    name: "Repair Invoice",
    type: "document",
    source: "api",
    documentType: "Repair Invoice",
  },
  {
    id: "doc-8",
    name: "Discharge Voucher",
    type: "document",
    source: "api",
    documentType: "Discharge Voucher",
  },
  {
    id: "doc-9",
    name: "KYC Details",
    type: "document",
    source: "api",
    documentType: "KYC Details",
  },
  {
    id: "doc-10",
    name: "Bank Details",
    type: "document",
    source: "api",
    documentType: "Bank Details",
  },
];

/**
 * Photo Categories Configuration
 * 
 * Defines the available photo categories and their display labels
 */
export const photoCategories = [
  { value: "initial", label: "Initial" },
  { value: "intermediate", label: "Intermediate" },
  { value: "complete", label: "Complete" },
  { value: "spot", label: "Spot/Insured/Others" },
] as const;

/**
 * Document Types Configuration
 * 
 * Common document types used in insurance claims
 */
export const documentTypes = [
  "RC Book",
  "Driving License",
  "Insurance",
  "Pollution",
  "Claim Form",
  "Estimate",
  "Repair Invoice",
  "Discharge Voucher",
  "KYC Details",
  "Bank Details",
] as const;

/**
 * Helper Functions
 */

/**
 * Get photos by category
 */
export function getPhotosByCategory(category: string): GalleryItem[] {
  return photoItems.filter((item) => item.category === category);
}

/**
 * Get total photo count
 */
export function getTotalPhotoCount(): number {
  return photoItems.length;
}

/**
 * Get total document count
 */
export function getTotalDocumentCount(): number {
  return documentItems.length;
}

/**
 * Get photo by ID
 */
export function getPhotoById(id: string): GalleryItem | undefined {
  return photoItems.find((item) => item.id === id);
}

/**
 * Get document by ID
 */
export function getDocumentById(id: string): GalleryItem | undefined {
  return documentItems.find((item) => item.id === id);
}

/**
 * Get all items (photos + documents)
 */
export function getAllItems(): GalleryItem[] {
  return [...photoItems, ...documentItems];
}

/**
 * Survey Details Dummy Data
 * 
 * Default values for survey details form in SurveyDetailsModal
 */
export const defaultSurveyDetails = {
  referenceNumber: "SM0021/TASK/2025-26/00001",
  assetDetails: "UP-17C-9291",
  surveyType: "Valuation",
  defaultStampImage: "https://images.unsplash.com/photo-1587569298236-28ceab2d321e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
} as const;

/**
 * Profile Dummy Data
 * 
 * Default values for profile information
 */
export const defaultProfileData = {
  individual: {
    name: "Rajiv Chauhan",
    mobile: "+91 8006003588",
    suffix: "Surveyor & Loss Assessor",
  },
  company: {
    name: "TASK Insurance",
    mobile: "+91 8006003588",
    suffix: "Surveyors & Loss Assessors",
  },
  logout: {
    name: "Rajiv Chauhan",
    mobile: "+91 98765 43210",
  },
} as const;

/**
 * Survey Types Configuration
 * 
 * Available survey types for "Others" department
 */
export const surveyTypes = [
  "Valuation",
  "Pre-Inspection",
  "Investigation",
  "Reinspection",
  "Assessment",
] as const;