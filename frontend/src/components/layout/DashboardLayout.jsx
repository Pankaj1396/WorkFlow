import { useState } from "react";
import { X } from "lucide-react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar.jsx";
import Topbar from "./Topbar.jsx";

const DashboardLayout = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-gray-200 bg-white lg:block">
        <Sidebar onNavigate={closeMobileMenu} />
      </aside>

      {/* Mobile Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Overlay */}
          <button
            type="button"
            aria-label="Close navigation"
            onClick={closeMobileMenu}
            className="absolute inset-0 bg-black/40"
          />

          {/* Sidebar panel */}
          <aside className="relative h-full w-72 max-w-[85vw] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-4">
              <span className="text-lg font-bold text-gray-900">WorkFlow</span>

              <button
                type="button"
                onClick={closeMobileMenu}
                aria-label="Close navigation"
                className="rounded-lg p-2 hover:bg-gray-100 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <Sidebar onNavigate={closeMobileMenu} />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="min-w-0 lg:ml-64">
        {/* Topbar */}
        <Topbar setMobileMenuOpen={setMobileMenuOpen} />

        {/* Page Content */}
        <main className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
