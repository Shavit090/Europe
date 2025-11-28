import React from 'react';

export enum OrderStatus {
  NEW = 'New',
  PLANNED = 'Planned',
  IN_TRANSIT = 'In Transit',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled',
}

export enum CarrierStatus {
  ACTIVE = 'Active',
  PENDING = 'Pending Approval',
  BLOCKED = 'Blocked',
  EXPIRED = 'Insurance Expired'
}

export enum CargoType {
  GENERAL = 'General',
  REFRIGERATED = 'Refrigerated',
  HAZARDOUS = 'Hazardous',
  OVERSIZED = 'Oversized',
  LIQUID = 'Liquid'
}

export interface Client {
  id: string;
  name: string;
  vatNumber: string;
  contactPerson: string;
  email: string;
  paymentTerms: number; // days
  status: 'Active' | 'Prospect' | 'Blocked';
}

export interface Carrier {
  id: string;
  name: string;
  vatNumber: string;
  licenseNumber: string;
  insuranceExpiry: string; // ISO Date for CMR Insurance
  dispatcherName: string;
  email: string;
  phone: string;
  truckTypes: string[]; // e.g., ["Mega", "Tautliner", "Frigo"]
  fleetSize: number;
  rating: number; // 1-5 stars
  paymentTerms: number; // days
  status: CarrierStatus;
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  clientRef: string;
  status: OrderStatus;
  date: string;
  clientId: string;
  carrierId: string;
  loadingAddress: string;
  unloadingAddress: string;
  deliveryDate: string;
  
  // Logistics Details
  distanceKm: number;
  weightKg: number;
  loadingMeters: number; // LDM
  goodsDescription: string;
  cargoType: CargoType; // New field
  incoterms: string; // e.g. DAP, EXW
  
  // Financials
  sellPrice: number;
  buyPrice: number;
  profit: number;
  currency: string;
  
  // Admin
  documentsReceived: boolean;
  invoiceSent: boolean;
  
  // Execution
  driverName?: string;
  truckPlate?: string;
}

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}