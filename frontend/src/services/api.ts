import api from '@/lib/axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
// ========================================
// AUTH
// ========================================

export const login = async (email: string, password: string) => {
  // TODO: Implement with Laravel
  console.log('login() - To be implemented');
  throw new Error('Not implemented yet');
};

export const logout = async () => {
  // TODO: Implement with Laravel
  console.log('logout() - To be implemented');
  localStorage.removeItem('token');
};

export const getUser = async () => {
  // TODO: Implement with Laravel
  console.log('getUser() - To be implemented');
  throw new Error('Not implemented yet');
};

// ========================================
// SETTINGS
// ========================================

export const getSettings = async () => {
  // TODO: Implement with Laravel
  // Pour l'instant, retourne des valeurs par défaut
  return {
    success: true,
    data: {
      company_name: 'RentaCarPro',
      primary_color: '#3B82F6',
      secondary_color: '#10B981',
      phone: '+212 5 00 00 00 00',
      email: 'contact@rentacarpro.com',
    },
  };
};

// ========================================
// CARS
// ========================================

const mapCarFromBackend = (data: any) => ({
  id: String(data.id),
  name: data.name,
  brand: data.brand,
  model: data.model,
  year: data.year,
  category: data.category,
  price: Number(data.price),
  image: data.image?.startsWith('http')
    ? data.image
    : `http://127.0.0.1:8000/storage/${data.image?.replace(/^\/?storage\//, '')}`,
  available: !!data.available,
  transmission: data.transmission,
  fuelType: data.fuel_type || data.fuelType,
  doors: data.doors,
  passengers: data.passengers,
  features: Array.isArray(data.features) ? data.features : (data.features ? JSON.parse(data.features) : []),
  createdAt: data.created_at || data.createdAt,
});

export const getCars = async (_filters: Record<string, unknown> = {}) => {
  const response = await api.get('/cars', { params: _filters });
  const data = response.data?.data || response.data || [];
  return {
    success: true,
    data: Array.isArray(data) ? data.map(mapCarFromBackend) : [],
  };
};

export const createCar = async (carData: unknown) => {
  const response = await api.post('/cars', carData);
  return response.data;
};

export const updateCar = async (id: string | number, carData: unknown) => {
  const response = await api.put(`/cars/${id}`, carData);
  return response.data;
};

export const deleteCar = async (id: string | number) => {
  const response = await api.delete(`/cars/${id}`);
  return response.data;
};

// ========================================
// RESERVATIONS
// ========================================

export const getReservations = async () => {
  const response = await api.get('/reservations');
  return response.data; // Conserve la structure { success: true, data: [...] } ou le tableau directement
};

export const createReservation = async (reservationData: unknown) => {
  const response = await api.post('/reservations', reservationData);
  return response.data;
};

// ========================================
// DOCUMENTS API
// ========================================

const mapDocumentFromBackend = (data: any) => ({
  id: String(data.id),
  carId: data.car_id ? String(data.car_id) : undefined,
  car: data.car ? {
    id: String(data.car.id),
    name: data.car.name,
    brand: data.car.brand,
    model: data.car.model,
  } : undefined,
  reservationId: data.reservation_id ? String(data.reservation_id) : undefined,
  type: data.type,
  name: data.name,
  fileUrl: data.file_url?.startsWith('http')
    ? data.file_url
    : `http://127.0.0.1:8000${data.file_url}`,
  expiryDate: data.expiry_date || data.expiryDate,
  status: data.status,
  notes: data.notes,
  createdAt: data.created_at || data.createdAt,
  updatedAt: data.updated_at || data.updatedAt,
});

export const documentsApi = {
  getAll: async () => {
    const response = await api.get('/documents');
    const docs = response.data?.data || response.data || [];
    return Array.isArray(docs) ? docs.map(mapDocumentFromBackend) : [];
  },
  create: async (data: { name: string; type: string; file: File; carId?: string; reservationId?: string; expiryDate?: string; notes?: string }) => {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('type', data.type);
    formData.append('file', data.file);
    if (data.carId) formData.append('car_id', data.carId);
    if (data.reservationId) formData.append('reservation_id', data.reservationId);
    if (data.expiryDate) formData.append('expiry_date', data.expiryDate);
    if (data.notes) formData.append('notes', data.notes);

    const response = await api.post('/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    const doc = response.data?.data || response.data;
    return mapDocumentFromBackend(doc);
  },
  delete: async (id: string | number) => {
    await api.delete(`/documents/${id}`);
  },
};

// ========================================
// MAINTENANCE API (stub object for AdminMaintenancePage)
// ========================================

const mapMaintenanceToBackend = (data: any) => ({
  car_id: data.carId,
  type: data.type,
  description: data.description,
  cost: data.cost,
  mileage_at_service: data.mileageAtService,
  scheduled_date: data.scheduledDate,
  status: data.status,
  vendor: data.vendor,
  notes: data.notes,
});

const mapMaintenanceFromBackend = (data: any) => ({
  id: data.id?.toString(),
  carId: data.car_id?.toString() || data.carId,
  type: data.type,
  description: data.description,
  cost: Number(data.cost),
  mileageAtService: data.mileage_at_service || data.mileageAtService,
  scheduledDate: data.scheduled_date || data.scheduledDate,
  completedDate: data.completed_date || data.completedDate,
  status: data.status,
  vendor: data.vendor,
  notes: data.notes,
  createdAt: data.created_at || data.createdAt,
  updatedAt: data.updated_at || data.updatedAt,
});

export const maintenanceApi = {
  create: async (formData: any) => {
    const payload = mapMaintenanceToBackend(formData);
    const response = await api.post('/maintenance', payload);
    const data = response.data?.data || response.data;
    return mapMaintenanceFromBackend(data);
  },
  update: async (id: string | number, formData: any) => {
    const payload = mapMaintenanceToBackend(formData);
    const response = await api.put(`/maintenance/${id}`, payload);
    const data = response.data?.data || response.data;
    return mapMaintenanceFromBackend(data);
  },
  updateStatus: async (id: string | number, newStatus: string) => {
    const response = await api.put(`/maintenance/${id}`, { status: newStatus });
    const data = response.data?.data || response.data;
    return mapMaintenanceFromBackend(data);
  },
  delete: async (id: string | number) => {
    const response = await api.delete(`/maintenance/${id}`);
    return response.data;
  },
};

// ========================================
// PAYMENTS API
// ========================================

const mapPaymentFromBackend = (data: any) => {
  const reservation = data.reservation;
  const car = reservation?.car;
  return {
    id: String(data.id),
    reservationId: data.reservation_id ? String(data.reservation_id) : data.reservationId,
    amount: Number(data.amount),
    amountPaid: Number(data.amount_paid || 0),
    method: data.method as any,
    status: data.status as any,
    paidAt: data.paid_at || data.paidAt,
    reference: data.reference,
    notes: data.notes,
    createdAt: data.created_at || data.createdAt,
    updatedAt: data.updated_at || data.updatedAt,
    // Nested reservation data from eager loading
    customerName: reservation?.customer_name || reservation?.customerName || '',
    customerPhone: reservation?.customer_phone || reservation?.customerPhone || '',
    carBrand: car?.brand || '',
    carModel: car?.model || '',
    carImage: car?.image || '',
  };
};

export const paymentsApi = {
  getAll: async () => {
    const response = await api.get('/payments');
    // Laravel paginate returns data in 'data' field
    const items = response.data?.data?.data || response.data?.data || response.data || [];
    return Array.isArray(items) ? items.map(mapPaymentFromBackend) : [];
  },
  update: async (id: string | number, data: any) => {
    const payload = {
      amount: data.amount,
      amount_paid: data.amountPaid,
      method: data.method,
      status: data.status,
      reference: data.reference,
      notes: data.notes,
    };
    const response = await api.put(`/payments/${id}`, payload);
    const result = response.data?.data || response.data;
    return mapPaymentFromBackend(result);
  },
  updateStatus: async (id: string | number, status: string) => {
    const response = await api.patch(`/payments/${id}/status`, { status });
    const result = response.data?.data || response.data;
    return mapPaymentFromBackend(result);
  },
  delete: async (id: string | number) => {
    await api.delete(`/payments/${id}`);
  },
  downloadReceipt: async (id: string | number) => {
    const response = await api.get(`/payments/${id}/receipt`, {
      responseType: 'blob',
    });
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const blobUrl = URL.createObjectURL(blob);
    window.open(blobUrl, '_blank');
  },
};

// ========================================
// CONTRACTS API
// ========================================

const mapContractFromBackend = (data: any) => ({
  id: String(data.id),
  reservationId: data.reservation_id ? String(data.reservation_id) : data.reservationId,
  contractNumber: data.contract_number || data.contractNumber,
  language: data.language,
  status: data.status,
  startDate: data.start_date || data.startDate,
  endDate: data.end_date || data.endDate,
  totalPrice: data.total_price != null ? Number(data.total_price) : data.totalPrice,
  notes: data.notes,
  pdfUrl: data.pdf_url
    ? (data.pdf_url.startsWith('http')
      ? data.pdf_url.replace(/^(http:\/\/[^\/]+)\/(?!storage\/)(.*)/, '$1/storage/$2')
      : `http://127.0.0.1:8000/storage/${data.pdf_url.replace(/^\//, '')}`)
    : data.pdfUrl,
  signedAt: data.signed_at || data.signedAt,
  signatureUrl: data.signature_url || data.signatureUrl,
  terms: data.terms,
  createdAt: data.created_at || data.createdAt,
  updatedAt: data.updated_at || data.updatedAt,
  // Keep nested reservation if present
  reservation: data.reservation ? {
    ...data.reservation,
    id: String(data.reservation.id),
    customerName: data.reservation.customer_name || data.reservation.customerName,
    customerEmail: data.reservation.customer_email || data.reservation.customerEmail,
    customerPhone: data.reservation.customer_phone || data.reservation.customerPhone,
    carId: data.reservation.car_id ? String(data.reservation.car_id) : data.reservation.carId,
  } : undefined,
});

export const contractsApi = {
  getAll: async () => {
    const response = await api.get('/contracts');
    const items = response.data?.data || response.data || [];
    return Array.isArray(items) ? items.map(mapContractFromBackend) : [];
  },
  create: async (data: {
    reservation_id: string;
    language: string;
    start_date: string;
    end_date: string;
    total_price: number;
    notes?: string;
    terms?: string;
  }) => {
    const response = await api.post('/contracts', data);
    const doc = response.data?.data || response.data;
    return mapContractFromBackend(doc);
  },
  delete: async (id: string | number) => {
    await api.delete(`/contracts/${id}`);
  },
  generatePdf: async (id: string | number) => {
    const response = await api.post(`/contracts/${id}/generate-pdf`);
    const data = response.data?.data || response.data;
    return {
      pdfUrl: data.pdf_url
        ? (data.pdf_url.startsWith('http') ? data.pdf_url : `http://127.0.0.1:8000${data.pdf_url.startsWith('/') ? '' : '/'}${data.pdf_url}`)
        : data.pdfUrl,
      contractNumber: data.contract_number || data.contractNumber,
    };
  },
};

// ========================================
// AUTRES FONCTIONS À AJOUTER AU BESOIN
// ========================================
