import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "@/i18n";
import BrandingSync from "@/components/branding/BrandingSync";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

// Public Pages
import LandingPage from "./pages/LandingPage";
import CarDetailPage from "./pages/CarDetailPage";
import PublicLoginPage from "./pages/PublicLoginPage";
import PublicRegisterPage from "./pages/PublicRegisterPage";
import BookingSuccessPage from "./pages/BookingSuccessPage";

// Admin Pages
import AdminLoginPage from "./pages/admin/AdminLoginPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminCarsPage from "./pages/admin/AdminCarsPage";
import AdminReservationsPage from "./pages/admin/AdminReservationsPage";
import AdminDocumentsPage from "./pages/admin/AdminDocumentsPage";
import AdminMaintenancePage from "./pages/admin/AdminMaintenancePage";
import AdminContractsPage from "./pages/admin/AdminContractsPage";
import AdminPaymentsPage from "./pages/admin/AdminPaymentsPage";
import AdminSettingsPage from "./pages/admin/AdminSettingsPage";

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <BrandingSync />
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public Pages */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/cars/:id" element={<CarDetailPage />} />
            <Route path="/login" element={<PublicLoginPage />} />
            <Route path="/register" element={<PublicRegisterPage />} />
            <Route path="/booking/success" element={<BookingSuccessPage />} />

            {/* Admin Login */}
            <Route path="/admin" element={<AdminLoginPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Protected Admin Routes */}
            <Route path="/admin/dashboard" element={
              <ProtectedRoute requireAdmin>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/cars" element={
              <ProtectedRoute requireAdmin>
                <AdminCarsPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/reservations" element={
              <ProtectedRoute requireAdmin>
                <AdminReservationsPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/documents" element={
              <ProtectedRoute requireAdmin>
                <AdminDocumentsPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/maintenance" element={
              <ProtectedRoute requireAdmin>
                <AdminMaintenancePage />
              </ProtectedRoute>
            } />
            <Route path="/admin/contracts" element={
              <ProtectedRoute requireAdmin>
                <AdminContractsPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/payments" element={
              <ProtectedRoute requireAdmin>
                <AdminPaymentsPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/settings" element={
              <ProtectedRoute requireAdmin>
                <AdminSettingsPage />
              </ProtectedRoute>
            } />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
