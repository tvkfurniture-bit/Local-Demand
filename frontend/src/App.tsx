import React, { useEffect, useState } from 'react';
import { DEFAULT_PUBLIC_SETTINGS, isBackendConfigured } from './config/appConfig';
import { AuthProvider, useAuth } from './context/AuthContext';
import { api } from './services/api';
import { BootstrapData } from './types';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { AlertBanner, ToastBanner } from './components/ui/CommonUI';
import { HomePage } from './pages/public/HomePage';
import { ExploreGapsPage } from './pages/public/ExploreGapsPage';
import { ProvidersDirectoryPage } from './pages/public/ProvidersDirectoryPage';
import { PricingPage } from './pages/public/PricingPage';
import {
  AboutPage,
  FaqsPage,
  PrivacyPage,
  SupportPage,
  TermsPage
} from './pages/public/InfoPages';
import { LoginPage, RegisterPage } from './pages/auth/AuthPages';
import { CustomerDashboard } from './pages/customer/CustomerDashboard';
import { ProviderDashboard } from './pages/provider/ProviderDashboard';
import { AdminDashboard } from './pages/admin/AdminDashboard';

interface ToastState {
  id: number;
  type: 'success' | 'error' | 'info';
  message: string;
}

const AppRoutes: React.FC<{
  bootstrap: BootstrapData | null;
  isBootstrapping: boolean;
  onToast: (type: 'success' | 'error' | 'info', message: string) => void;
}> = ({ bootstrap, isBootstrapping, onToast }) => {
  const { user, isAuthenticated, isAuthLoading } = useAuth();
  const [currentRoute, setCurrentRoute] = useState<string>(() => {
    const hash = window.location.hash.replace(/^#/, '');
    return hash || '/';
  });

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#/, '');
      setCurrentRoute(hash || '/');
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (path: string) => {
    const clean = path.startsWith('/') ? path : `/${path}`;
    window.location.hash = clean;
  };

  const parsedUrl = new URL(`http://dummy.local${currentRoute}`);
  const pathname = parsedUrl.pathname;
  const searchParams = parsedUrl.searchParams;

  const selectedGapId = searchParams.get('id') || searchParams.get('gapId') || '';
  const selectedProviderId = searchParams.get('id') || searchParams.get('providerId') || '';
  const initialGapId = searchParams.get('gapId') || '';

  // Role Protection
  if (pathname.startsWith('/dashboard/admin')) {
    if (isAuthLoading) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center p-8">
          <p className="text-sm text-slate-500">Checking administrator authorization...</p>
        </div>
      );
    }
    if (!isAuthenticated || user?.Role !== 'Admin') {
      return (
        <div className="max-w-md mx-auto my-16 p-4">
          <AlertBanner
            variant="error"
            title="Administrator Access Restricted"
            message="You must be logged in as an administrator to access the command centre."
          />
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="text-sm font-semibold text-blue-600 hover:underline cursor-pointer"
            >
              Go to Login &rarr;
            </button>
          </div>
        </div>
      );
    }
    return (
      <AdminDashboard bootstrap={bootstrap} onNavigate={navigate} onToast={onToast} />
    );
  }

  if (pathname.startsWith('/dashboard/provider')) {
    if (isAuthLoading) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center p-8">
          <p className="text-sm text-slate-500">Loading provider command centre...</p>
        </div>
      );
    }
    if (!isAuthenticated || user?.Role !== 'Provider') {
      return (
        <div className="max-w-md mx-auto my-16 p-4">
          <AlertBanner
            variant="warning"
            title="Provider Authentication Required"
            message="Please log in with your verified provider credentials."
          />
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="text-sm font-semibold text-blue-600 hover:underline cursor-pointer"
            >
              Sign In &rarr;
            </button>
          </div>
        </div>
      );
    }
    return (
      <ProviderDashboard bootstrap={bootstrap} onNavigate={navigate} onToast={onToast} />
    );
  }

  if (pathname.startsWith('/dashboard/customer')) {
    if (isAuthLoading) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center p-8">
          <p className="text-sm text-slate-500">Loading your customer dashboard...</p>
        </div>
      );
    }
    if (!isAuthenticated) {
      return (
        <div className="max-w-md mx-auto my-16 p-4">
          <AlertBanner
            variant="info"
            title="Authentication Required"
            message="Please sign in to view your service requests, watchlist, and verified ratings."
          />
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="text-sm font-semibold text-blue-600 hover:underline cursor-pointer"
            >
              Log in &rarr;
            </button>
          </div>
        </div>
      );
    }
    return (
      <CustomerDashboard bootstrap={bootstrap} onNavigate={navigate} onToast={onToast} />
    );
  }

  // Public & Auth Pages
  switch (pathname) {
    case '/gaps':
      return (
        <ExploreGapsPage
          bootstrap={bootstrap}
          selectedGapId={selectedGapId}
          onNavigate={navigate}
          onToast={onToast}
        />
      );

    case '/providers':
      return (
        <ProvidersDirectoryPage
          bootstrap={bootstrap}
          selectedProviderId={selectedProviderId}
          initialGapId={initialGapId}
          onNavigate={navigate}
          onToast={onToast}
        />
      );

    case '/pricing':
      return <PricingPage bootstrap={bootstrap} onNavigate={navigate} />;

    case '/about':
      return <AboutPage bootstrap={bootstrap} onNavigate={navigate} onToast={onToast} />;

    case '/faqs':
      return <FaqsPage bootstrap={bootstrap} onNavigate={navigate} onToast={onToast} />;

    case '/support':
      return <SupportPage bootstrap={bootstrap} onNavigate={navigate} onToast={onToast} />;

    case '/terms':
      return <TermsPage bootstrap={bootstrap} onNavigate={navigate} onToast={onToast} />;

    case '/privacy':
      return <PrivacyPage bootstrap={bootstrap} onNavigate={navigate} onToast={onToast} />;

    case '/login':
      return <LoginPage bootstrap={bootstrap} onNavigate={navigate} onToast={onToast} />;

    case '/register':
      return <RegisterPage bootstrap={bootstrap} onNavigate={navigate} onToast={onToast} />;

    case '/':
    default:
      return (
        <HomePage
          bootstrap={bootstrap}
          isBootstrapping={isBootstrapping}
          onNavigate={navigate}
          onToast={onToast}
        />
      );
  }
};

export const AppContent: React.FC = () => {
  const [bootstrap, setBootstrap] = useState<BootstrapData | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [currentPath, setCurrentPath] = useState<string>(() => {
    const hash = window.location.hash.replace(/^#/, '');
    return hash.split('?')[0] || '/';
  });

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#/, '');
      setCurrentPath(hash.split('?')[0] || '/');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    let active = true;
    if (!isBackendConfigured()) {
      setIsBootstrapping(false);
      return;
    }
    api
      .getPublicBootstrap()
      .then((data) => {
        if (active) setBootstrap(data);
      })
      .catch(() => {
        // Fallback gracefully
      })
      .finally(() => {
        if (active) setIsBootstrapping(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleToast = (type: 'success' | 'error' | 'info', message: string) => {
    const id = Date.now();
    setToast({ id, type, message });
    window.setTimeout(() => {
      setToast((cur) => (cur?.id === id ? null : cur));
    }, 4500);
  };

  const navigate = (path: string) => {
    const clean = path.startsWith('/') ? path : `/${path}`;
    window.location.hash = clean;
  };

  const settings = bootstrap?.settings || DEFAULT_PUBLIC_SETTINGS;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {!isBackendConfigured() && (
        <div className="bg-amber-600 text-white px-4 py-2 text-center text-xs font-semibold">
          Notice: Backend Apps Script API URL is not configured. Set VITE_APPS_SCRIPT_URL in your
          environment.
        </div>
      )}

      <Navbar
        platformName={settings.PLATFORM_NAME}
        currentPath={currentPath}
        onNavigate={navigate}
      />

      <main className="flex-1">
        <AppRoutes
          bootstrap={bootstrap}
          isBootstrapping={isBootstrapping}
          onToast={handleToast}
        />
      </main>

      <Footer settings={settings} onNavigate={navigate} />

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
