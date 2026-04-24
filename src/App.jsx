import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from "./components/auth/LoginPage";
import DashboardPage from "./components/dashboard/DashboardPage";
import DonationsPage from "./components/dashboard/DonationsPage";
import CreateDonationPage from "./components/dashboard/CreateDonationPage";
import EditDonationPage from "./components/dashboard/EditDonationPage";
import CreateSolicitationPage from "./components/dashboard/CreateSolicitationPage";
import EditSolicitationPage from "./components/dashboard/EditSolicitationPage";
import RequestsPage from "./components/dashboard/RequestsPage";
import MapPage from "./components/dashboard/MapPage";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import DashboardLayout from "./components/dashboard/DashboardLayout";
import RegisterPage from "./components/auth/RegisterPage";

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col">
        <nav className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shrink-0">
              S
            </div>
            <span className="font-bold text-base sm:text-xl tracking-tight text-slate-800 uppercase italic truncate">
              SOS CONNECT
            </span>
          </div>
        </nav>
        <main className="flex-1 p-3 sm:p-6 w-full max-w-7xl mx-auto overflow-hidden">
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <DashboardPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/donations"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <DonationsPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/requests"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <RequestsPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/map"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <MapPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/donations/create"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <CreateDonationPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/donations/edit/:id"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <EditDonationPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/requests/create"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <CreateSolicitationPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/requests/edit/:id"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <EditSolicitationPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
