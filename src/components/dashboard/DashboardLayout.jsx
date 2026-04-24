import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Heart,
  ClipboardList,
  Map as MapIcon,
  LogOut,
  User as UserIcon,
  Menu,
  X,
} from "lucide-react";

export default function DashboardLayout({ children }) {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const userEmail = localStorage.getItem("userEmail");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    navigate("/");
  };

  const navLinks = [
    { name: "Painel", path: "/dashboard", icon: LayoutDashboard },
    { name: "Doações", path: "/donations", icon: Heart },
    { name: "Solicitações", path: "/requests", icon: ClipboardList },
    { name: "Mapa", path: "/map", icon: MapIcon },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full min-h-[calc(100vh-160px)] relative">
      {/* Mobile Top Bar */}
      <div className="lg:hidden flex items-center justify-between p-4 bg-white border border-slate-200 rounded-2xl shadow-sm mb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 bg-slate-50 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <Menu size={24} />
          </button>
          <span className="font-black text-slate-900 tracking-tight">
            SOS Rio Grande
          </span>
        </div>
        {userEmail && (
          <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
            <UserIcon size={18} />
          </div>
        )}
      </div>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200 p-6 flex flex-col justify-between transition-transform duration-300 lg:static lg:w-64 lg:max-h-[calc(100vh-160px)] lg:border lg:rounded-3xl lg:shadow-sm lg:translate-x-0
        ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
      `}
      >
        <div className="space-y-8">
          {/* Mobile Sidebar Header */}
          <div className="lg:hidden flex items-center justify-between mb-2">
            <span className="font-black text-slate-900 tracking-tight text-xl">
              SOS Rio Grande
            </span>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-2 hover:bg-slate-50 rounded-xl transition-colors"
            >
              <X size={24} className="text-slate-500" />
            </button>
          </div>

          <div className="space-y-6">
            {/* User Email section at TOP */}
            {userEmail && (
              <div className="flex items-center gap-3 px-4 py-3 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 shrink-0 shadow-sm">
                  <UserIcon size={20} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">
                    Logado como
                  </span>
                  <span className="text-sm font-bold text-slate-700 truncate">
                    {userEmail}
                  </span>
                </div>
              </div>
            )}

            <nav className="space-y-2">
              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${
                      isActive
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent"
                    }`
                  }
                >
                  <link.icon size={20} />
                  <span>{link.name}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl font-bold text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all group"
          >
            <LogOut
              size={20}
              className="group-hover:rotate-12 transition-transform"
            />
            <span>Sair do Painel</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 w-full lg:overflow-visible">{children}</main>
    </div>
  );
}
