import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Car,
  Reservation,
  Payment,
  Document,
  MaintenanceRecord,
  Contract,
  SiteSettings,
  AdminNotification
} from '@/types';
import { mockCars, mockReservations, defaultSettings } from '@/data/mockData';
import carService from '@/services/carService';

// ============================================
// STORE INTERFACES
// ============================================

interface AppState {
  // Data
  cars: Car[];
  reservations: Reservation[];
  payments: Payment[];
  documents: Document[];
  maintenanceRecords: MaintenanceRecord[];
  contracts: Contract[];
  settings: SiteSettings;
  notifications: AdminNotification[];

  // Car Actions
  fetchCars: () => Promise<void>;
  addCar: (car: Omit<Car, 'id' | 'createdAt'>) => void;
  updateCar: (id: string, updates: Partial<Car>) => void;
  deleteCar: (id: string) => void;
  toggleCarAvailability: (id: string) => void;

  // Reservation Actions
  fetchReservations: () => Promise<void>;
  addReservation: (reservation: Omit<Reservation, 'id' | 'createdAt' | 'status'>) => string;
  updateReservation: (id: string, updates: Partial<Reservation>) => void;
  updateReservationStatus: (id: string, status: Reservation['status']) => void;
  deleteReservation: (id: string) => void;

  // Payment Actions
  fetchPayments: () => Promise<void>;
  addPayment: (payment: Omit<Payment, 'id' | 'createdAt'>) => void;
  updatePayment: (id: string, updates: Partial<Payment>) => void;
  markPaymentPaid: (id: string) => void;
  deletePayment: (id: string) => Promise<void>;

  // Document Actions
  fetchDocuments: () => Promise<void>;
  addDocument: (document: Omit<Document, 'id' | 'createdAt' | 'status'> & { id?: string; createdAt?: string; status?: string }) => void;
  updateDocument: (id: string, updates: Partial<Document>) => void;
  deleteDocument: (id: string) => void;

  // Maintenance Actions
  addMaintenance: (record: Omit<MaintenanceRecord, 'id' | 'createdAt'> & { id?: string, createdAt?: string }) => void;
  updateMaintenance: (id: string, updates: Partial<MaintenanceRecord>) => void;
  completeMaintenance: (id: string) => void;
  deleteMaintenance: (id: string) => void;

  // Contract Actions
  fetchContracts: () => Promise<void>;
  createContract: (
    reservationId: string,
    language: 'en' | 'fr' | 'ar',
    overrides?: {
      startDate?: string;
      endDate?: string;
      totalPrice?: number;
      notes?: string;
    }
  ) => Promise<Contract>;
  updateContract: (id: string, updates: Partial<Contract>) => void;
  deleteContract: (id: string) => Promise<void>;

  // Settings Actions
  updateSettings: (updates: Partial<SiteSettings>) => void;

  // Notification Actions (Backend-ready for Laravel)
  addNotification: (notification: Omit<AdminNotification, 'id' | 'read' | 'createdAt'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;

  // Computed / Helpers
  getCarById: (id: string) => Car | undefined;
  getReservationById: (id: string) => Reservation | undefined;
  getReservationsByCarId: (carId: string) => Reservation[];
  getPaymentsByReservationId: (reservationId: string) => Payment[];
  getDocumentsByCarId: (carId: string) => Document[];
  getMaintenanceByCarId: (carId: string) => MaintenanceRecord[];
  getContractByReservationId: (reservationId: string) => Contract | undefined;
  getExpiringDocuments: () => Document[];
  getPendingPayments: () => Payment[];
  getUpcomingMaintenance: () => MaintenanceRecord[];
  calculateRevenue: (period: 'today' | 'week' | 'month' | 'year') => number;
}

// ============================================
// HELPER FUNCTIONS
// ============================================

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2);

const getDocumentStatus = (expiryDate?: string): Document['status'] => {
  if (!expiryDate) return 'valid';
  const expiry = new Date(expiryDate);
  const now = new Date();
  const daysUntilExpiry = Math.floor((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (daysUntilExpiry < 0) return 'expired';
  if (daysUntilExpiry <= 30) return 'expiring';
  return 'valid';
};

const generateContractNumber = () => {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `CTR-${year}-${random}`;
};

// ============================================
// INITIAL DATA
// ============================================

const initialPayments: Payment[] = [

];

const initialDocuments: Document[] = [

];

const initialMaintenance: MaintenanceRecord[] = [

];

const initialContracts: Contract[] = [

];

// ============================================
// STORE IMPLEMENTATION
// ============================================

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial State
      cars: mockCars,
      reservations: mockReservations,
      payments: initialPayments,
      documents: initialDocuments,
      maintenanceRecords: initialMaintenance,
      contracts: initialContracts,
      settings: defaultSettings,
      notifications: [],

      // =========== CAR ACTIONS ===========
      fetchCars: async () => {
        try {
          const fetchedCars = await carService.getAll();
          set({ cars: fetchedCars });
        } catch (error) {
          console.error("Failed to fetch cars for maintenance", error);
        }
      },
      addCar: (car) => {
        const newCar: Car = {
          ...car,
          id: generateId(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ cars: [...state.cars, newCar] }));
      },

      updateCar: (id, updates) => {
        set((state) => ({
          cars: state.cars.map((c) =>
            c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c
          ),
        }));
      },

      deleteCar: (id) => {
        set((state) => ({ cars: state.cars.filter((c) => c.id !== id) }));
      },

      toggleCarAvailability: (id) => {
        set((state) => ({
          cars: state.cars.map((c) =>
            c.id === id ? { ...c, available: !c.available } : c
          ),
        }));
      },

      // =========== RESERVATION ACTIONS ===========
      fetchReservations: async () => {
        try {
          const { getReservations } = await import('@/services/api');
          const response = await getReservations() as any;
          const items = response.data?.data || response.data || [];
          // Simple mapping for now, can be improved
          const mapped = items.map((r: any) => ({
            ...r,
            id: String(r.id),
            carId: String(r.car_id || r.carId),
            customerName: r.customer_name || r.customerName,
            customerEmail: r.customer_email || r.customerEmail,
            customerPhone: r.customer_phone || r.customerPhone,
            pickupDate: r.pickup_date || r.pickupDate,
            returnDate: r.return_date || r.returnDate,
            totalPrice: Number(r.total_price || r.totalPrice),
          }));
          set({ reservations: mapped });
        } catch (error) {
          console.error('Failed to fetch reservations', error);
        }
      },

      addReservation: (reservation) => {
        const id = generateId();
        const newReservation: Reservation = {
          ...reservation,
          id,
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ reservations: [...state.reservations, newReservation] }));

        // Trigger notification for agency owner
        // Backend-ready: Event ReservationCreated
        const car = get().getCarById(reservation.carId);
        get().addNotification({
          type: 'new_reservation',
          title: 'admin.notifications.newReservation',
          message: `${reservation.customerName} - ${car?.name || 'Vehicle'}`,
          reservationId: id,
          carId: reservation.carId,
          customerName: reservation.customerName,
          carName: car?.name,
          startDate: reservation.pickupDate,
          endDate: reservation.returnDate,
        });

        return id;
      },

      updateReservation: (id, updates) => {
        set((state) => ({
          reservations: state.reservations.map((r) =>
            r.id === id ? { ...r, ...updates, updatedAt: new Date().toISOString() } : r
          ),
        }));
      },

      updateReservationStatus: (id, status) => {
        const reservation = get().reservations.find((r) => r.id === id);
        if (!reservation) return;

        set((state) => ({
          reservations: state.reservations.map((r) =>
            r.id === id ? { ...r, status, updatedAt: new Date().toISOString() } : r
          ),
        }));

        // Business logic: Block car when confirming
        if (status === 'confirmed' || status === 'active') {
          get().updateCar(reservation.carId, { available: false });
        }

        // Business logic: Free car when refusing/completing/cancelling
        if (status === 'refused' || status === 'completed' || status === 'cancelled') {
          get().updateCar(reservation.carId, { available: true });
        }
      },

      deleteReservation: (id) => {
        set((state) => ({
          reservations: state.reservations.filter((r) => r.id !== id),
          payments: state.payments.filter((p) => p.reservationId !== id),
          contracts: state.contracts.filter((c) => c.reservationId !== id),
        }));
      },

      // =========== PAYMENT ACTIONS ===========
      fetchPayments: async () => {
        try {
          const { paymentsApi } = await import('@/services/api');
          const fetched = await paymentsApi.getAll();
          set({ payments: fetched });
        } catch (error) {
          console.error('Failed to fetch payments', error);
        }
      },

      addPayment: (payment) => {
        const newPayment: Payment = {
          ...payment,
          id: generateId(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ payments: [...state.payments, newPayment] }));
      },

      updatePayment: (id, updates) => {
        set((state) => ({
          payments: state.payments.map((p) =>
            p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
          ),
        }));
      },

      markPaymentPaid: (id) => {
        set((state) => ({
          payments: state.payments.map((p) =>
            p.id === id
              ? { ...p, status: 'paid' as const, paidAt: new Date().toISOString() }
              : p
          ),
        }));
      },

      deletePayment: async (id) => {
        try {
          const { paymentsApi } = await import('@/services/api');
          await paymentsApi.delete(id);
        } catch (error) {
          console.error('Failed to delete payment from API', error);
        }
        set((state) => ({ payments: state.payments.filter((p) => p.id !== id) }));
      },

      // =========== DOCUMENT ACTIONS ===========
      fetchDocuments: async () => {
        try {
          const { documentsApi } = await import('@/services/api');
          const fetchedDocs = await documentsApi.getAll();
          set({ documents: fetchedDocs as Document[] });
        } catch (error) {
          console.error("Failed to fetch documents", error);
        }
      },
      addDocument: (document) => {
        const newDocument: Document = {
          ...document,
          id: document.id || generateId(),
          status: document.status as Document['status'] || getDocumentStatus(document.expiryDate),
          createdAt: document.createdAt || new Date().toISOString(),
        };
        set((state) => ({ documents: [...state.documents, newDocument] }));
      },

      updateDocument: (id, updates) => {
        set((state) => ({
          documents: state.documents.map((d) =>
            d.id === id
              ? {
                ...d,
                ...updates,
                status: getDocumentStatus(updates.expiryDate || d.expiryDate),
                updatedAt: new Date().toISOString(),
              }
              : d
          ),
        }));
      },

      deleteDocument: (id) => {
        set((state) => ({ documents: state.documents.filter((d) => d.id !== id) }));
      },

      // =========== MAINTENANCE ACTIONS ===========
      addMaintenance: (record) => {
        const newRecord: MaintenanceRecord = {
          ...record,
          id: record.id || generateId(),
          createdAt: record.createdAt || new Date().toISOString(),
        };
        set((state) => ({
          maintenanceRecords: [...state.maintenanceRecords, newRecord],
        }));
      },

      updateMaintenance: (id, updates) => {
        set((state) => ({
          maintenanceRecords: state.maintenanceRecords.map((m) =>
            m.id === id ? { ...m, ...updates, updatedAt: new Date().toISOString() } : m
          ),
        }));
      },

      completeMaintenance: (id) => {
        set((state) => ({
          maintenanceRecords: state.maintenanceRecords.map((m) =>
            m.id === id
              ? {
                ...m,
                status: 'completed' as const,
                completedDate: new Date().toISOString().split('T')[0],
              }
              : m
          ),
        }));
      },

      deleteMaintenance: (id) => {
        set((state) => ({
          maintenanceRecords: state.maintenanceRecords.filter((m) => m.id !== id),
        }));
      },

      // =========== CONTRACT ACTIONS ===========
      fetchContracts: async () => {
        try {
          const { contractsApi } = await import('@/services/api');
          const fetched = await contractsApi.getAll();
          set({ contracts: fetched as Contract[] });
        } catch (error) {
          console.error('Failed to fetch contracts', error);
        }
      },

      createContract: async (reservationId, language, overrides) => {
        const { contractsApi } = await import('@/services/api');
        const newContract = await contractsApi.create({
          reservation_id: reservationId,
          language,
          start_date: overrides?.startDate || '',
          end_date: overrides?.endDate || '',
          total_price: overrides?.totalPrice || 0,
          notes: overrides?.notes,
        });
        set((state) => ({ contracts: [...state.contracts, newContract as Contract] }));
        return newContract as Contract;
      },

      updateContract: (id, updates) => {
        set((state) => ({
          contracts: state.contracts.map((c) =>
            c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c
          ),
        }));
      },

      deleteContract: async (id) => {
        try {
          const { contractsApi } = await import('@/services/api');
          await contractsApi.delete(id);
        } catch (error) {
          console.error('Failed to delete contract from API', error);
        }
        set((state) => ({ contracts: state.contracts.filter((c) => c.id !== id) }));
      },

      // =========== SETTINGS ACTIONS ===========
      updateSettings: (updates) => {
        set((state) => ({ settings: { ...state.settings, ...updates } }));
      },

      // =========== NOTIFICATION ACTIONS ===========
      // Backend-ready: designed for Laravel API integration
      // Event: ReservationCreated, ReservationStatusChanged
      addNotification: (notification) => {
        const newNotification: AdminNotification = {
          ...notification,
          id: generateId(),
          read: false,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          notifications: [newNotification, ...state.notifications],
        }));
      },

      markNotificationRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id
              ? { ...n, read: true, readAt: new Date().toISOString() }
              : n
          ),
        }));
      },

      markAllNotificationsRead: () => {
        const now = new Date().toISOString();
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.read ? n : { ...n, read: true, readAt: now }
          ),
        }));
      },

      clearNotifications: () => {
        set({ notifications: [] });
      },

      // =========== COMPUTED / HELPERS ===========
      getCarById: (id) => get().cars.find((c) => c.id === id),

      getReservationById: (id) => get().reservations.find((r) => r.id === id),

      getReservationsByCarId: (carId) =>
        get().reservations.filter((r) => r.carId === carId),

      getPaymentsByReservationId: (reservationId) =>
        get().payments.filter((p) => p.reservationId === reservationId),

      getDocumentsByCarId: (carId) =>
        get().documents.filter((d) => d.carId === carId),

      getMaintenanceByCarId: (carId) =>
        get().maintenanceRecords.filter((m) => m.carId === carId),

      getContractByReservationId: (reservationId) =>
        get().contracts.find((c) => c.reservationId === reservationId),

      getExpiringDocuments: () =>
        get().documents.filter((d) => d.status === 'expiring' || d.status === 'expired'),

      getPendingPayments: () =>
        get().payments.filter((p) => p.status === 'pending'),

      getUpcomingMaintenance: () =>
        get().maintenanceRecords.filter((m) => m.status === 'scheduled'),

      calculateRevenue: (period) => {
        const now = new Date();
        const payments = get().payments.filter((p) => p.status === 'paid' && p.paidAt);

        return payments
          .filter((p) => {
            const paidDate = new Date(p.paidAt!);
            switch (period) {
              case 'today':
                return paidDate.toDateString() === now.toDateString();
              case 'week':
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                return paidDate >= weekAgo;
              case 'month':
                return (
                  paidDate.getMonth() === now.getMonth() &&
                  paidDate.getFullYear() === now.getFullYear()
                );
              case 'year':
                return paidDate.getFullYear() === now.getFullYear();
              default:
                return true;
            }
          })
          .reduce((sum, p) => sum + p.amount, 0);
      },
    }),
    {
      name: 'car-rental-storage',
      partialize: (state) => ({
        cars: state.cars,
        reservations: state.reservations,
        payments: state.payments,
        documents: state.documents,
        maintenanceRecords: state.maintenanceRecords,
        contracts: state.contracts,
        settings: state.settings,
        notifications: state.notifications,
      }),
    }
  )
);
