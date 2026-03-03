export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'admin' | 'staff';
  emailVerifiedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  remember?: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// ============================================
// CAR RENTAL SYSTEM - TYPE DEFINITIONS
// ============================================

export interface Car {
  id: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  pricePerDay: number;
  transmission: 'automatic' | 'manual';
  fuelType: 'petrol' | 'diesel' | 'hybrid' | 'electric';
  seats: number;
  doors: number;
  luggage: number;
  hasAC: boolean;
  available: boolean;
  image: string;
  images?: string[];
  features?: string[];
  licensePlate?: string;
  vin?: string;
  mileage?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Reservation {
  id: string;
  user_id?: number;
  user?: User;
  carId: string;
  car?: Car;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerIdNumber: string;
  pickupDate: string;
  returnDate: string;
  actualReturnDate?: string;
  pickupLocation: string;
  returnLocation: string;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'refused' | 'active' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Payment {
  id: string;
  reservationId: string;
  reservation?: Reservation;
  amount: number;
  amountPaid: number;
  method: 'cash' | 'card' | 'transfer' | 'not_set';
  status: 'pending' | 'paid' | 'refunded' | 'partial';
  paidAt?: string;
  reference?: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
  // From backend eager loading (reservation.car)
  customerName?: string;
  customerPhone?: string;
  carBrand?: string;
  carModel?: string;
  carImage?: string;
}

export interface Document {
  id: string;
  carId?: string;
  car?: Car;
  reservationId?: string;
  type: 'insurance' | 'registration' | 'inspection' | 'contract' | 'invoice' | 'other';
  name: string;
  fileUrl: string;
  expiryDate?: string;
  status: 'valid' | 'expiring' | 'expired';
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface MaintenanceRecord {
  id: string;
  carId: string;
  car?: Car;
  type: 'oil_change' | 'tire_rotation' | 'brake_service' | 'general_service' | 'repair' | 'inspection' | 'other';
  description: string;
  cost: number;
  mileageAtService?: number;
  scheduledDate: string;
  completedDate?: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  vendor?: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Contract {
  id: string;
  reservationId: string;
  reservation?: Reservation;
  contractNumber: string;
  language: 'en' | 'fr' | 'ar';
  /** Owner workflow: Draft until signed */
  status: 'draft' | 'signed';
  /** Editable (contract-specific) overrides */
  startDate?: string;
  endDate?: string;
  totalPrice?: number;
  notes?: string;
  pdfUrl?: string;
  signedAt?: string;
  signatureUrl?: string;
  terms?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface SiteSettings {
  logo: string;
  companyName: string;
  legalName?: string;
  taxId?: string;
  primaryColor: string;
  secondaryColor: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  city: string;
  country?: string;
  mapUrl: string;
  facebook: string;
  instagram: string;
  twitter: string;
  workingHours: string;
  defaultLanguage: 'en' | 'fr' | 'ar';
  currency?: string;
  contractTerms?: {
    en: string;
    fr: string;
    ar: string;
  };
}

export interface DashboardStats {
  totalCars: number;
  activeReservations: number;
  monthlyRevenue: number;
  upcomingReservations: Reservation[];
}

// Helper types
export type ReservationStatus = Reservation['status'];
export type PaymentStatus = Payment['status'];
export type PaymentMethod = Payment['method'];
export type DocumentType = Document['type'];
export type DocumentStatus = Document['status'];
export type MaintenanceType = MaintenanceRecord['type'];
export type MaintenanceStatus = MaintenanceRecord['status'];
export type FuelType = Car['fuelType'];
export type Transmission = Car['transmission'];

// ============================================
// NOTIFICATION SYSTEM
// Backend-ready: designed for Laravel API integration
// Event: ReservationCreated
// ============================================

export interface AdminNotification {
  id: string;
  type: 'new_reservation' | 'reservation_status_changed';
  title: string;
  message: string;
  /** Related entity IDs for navigation */
  reservationId?: string;
  carId?: string;
  /** Notification metadata */
  customerName?: string;
  carName?: string;
  startDate?: string;
  endDate?: string;
  /** Read state */
  read: boolean;
  readAt?: string;
  createdAt: string;
}
