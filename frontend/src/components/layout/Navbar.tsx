import React, { useState } from 'react';
import { Bell, LayoutDashboard, LogOut, MapPin, Menu, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/CommonUI';

interface NavbarProps {
  platformName: string;
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ platformName, currentPath, onNavigate }) => {
  const { isAuthenticated, user, unreadNotifications, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Demand Gaps', path: '/gaps' },
    { label: 'Verified Providers', path: '/providers' },
    { label: 'Pricing & How It Works', path: '/pricing' },
    { label: 'About', path: '/about' },
    { label: 'Support', path: '/support' }
  ];

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.Role === 'Admin') return '/dashboard/admin';
    if (user.Role === 'Provider') return '/dashboard/provider';
    return '/dashboard/customer';
  };

  const handleGo = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    onNavigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand */}
          <button
            type="button"
            onClick={() => handleGo('/')}
            className="flex items-center gap-2.5 text-left cursor-pointer group shrink-0"
          >
            <div className="h-9 w-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs group-hover:bg-blue-700 transition-colors">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-slate-900 leading-tight">
                {platformName}
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-slate-500">
                Hyperlocal Demand &amp; Verified Network
              </span>
            </div>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
            {navLinks.map((item) => {
              const active = currentPath === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleGo(item.path)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Desktop Auth Controls */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            {isAuthenticated && user ? (
              <>
                <button
                  type="button"
                  onClick={() => handleGo(getDashboardPath())}
                  className="relative inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-sm font-medium text-slate-800 cursor-pointer"
                  title="Open Dashboard & Notifications"
                >
                  {user.Role === 'Admin' ? (
                    <ShieldCheck className="h-4 w-4 text-blue-600" />
                  ) : (
                    <LayoutDashboard className="h-4 w-4 text-blue-600" />
                  )}
                  <span className="max-w-[140px] truncate">{user.Full_Name}</span>
                  <span className="text-[11px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-semibold">
                    {user.Role}
                  </span>
                  {unreadNotifications > 0 && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-600 text-white">
                      <Bell className="h-3 w-3" />
                      {unreadNotifications}
                    </span>
                  )}
                </button>
                <Button variant="ghost" size="sm" onClick={handleLogout} title="Log out">
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={() => handleGo('/login')}>
                  Log in
                </Button>
                <Button variant="primary" size="sm" onClick={() => handleGo('/register')}>
                  Get Started
                </Button>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <div className="flex lg:hidden items-center gap-2">
            {isAuthenticated && unreadNotifications > 0 && (
              <button
                type="button"
                onClick={() => handleGo(getDashboardPath())}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold bg-rose-600 text-white cursor-pointer"
                aria-label="Unread notifications"
              >
                <Bell className="h-3.5 w-3.5" />
                {unreadNotifications}
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1">
          {navLinks.map((item) => {
            const active = currentPath === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleGo(item.path)}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                  active ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <div className="pt-3 mt-3 border-t border-slate-200 space-y-2">
            {isAuthenticated && user ? (
              <>
                <Button
                  variant="primary"
                  className="w-full justify-center"
                  onClick={() => handleGo(getDashboardPath())}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>
                    {user.Role} Dashboard ({user.Full_Name})
                  </span>
                </Button>
                <Button variant="outline" className="w-full justify-center" onClick={handleLogout}>
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </Button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={() => handleGo('/login')}>
                  Log in
                </Button>
                <Button variant="primary" onClick={() => handleGo('/register')}>
                  Get Started
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
