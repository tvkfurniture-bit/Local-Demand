import React from 'react';
import { Globe, Mail, MapPin, Share2 } from 'lucide-react';
import { PublicSettings } from '../../types';

interface FooterProps {
  settings: PublicSettings;
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ settings, onNavigate }) => {
  const socialLinks = [
    {
      label: 'LinkedIn',
      url: settings.SOCIAL_LINKEDIN,
      svg: (
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      )
    },
    {
      label: 'X',
      url: settings.SOCIAL_X,
      svg: (
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      )
    },
    {
      label: 'Facebook',
      url: settings.SOCIAL_FACEBOOK,
      svg: (
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
        </svg>
      )
    },
    {
      label: 'Instagram',
      url: settings.SOCIAL_INSTAGRAM,
      svg: (
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
        </svg>
      )
    }
  ];

  const hasValidUrl = (url: string) => /^https?:\/\//i.test((url || '').trim());

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 text-white">
              <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center">
                <MapPin className="h-5 w-5" />
              </div>
              <span className="font-bold text-base">{settings.PLATFORM_NAME}</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Identifying services local communities repeatedly search for—and connecting
              verified local providers to close neighbourhood supply gaps.
            </p>
            <div className="flex items-center gap-2 pt-1">
              {socialLinks.map((item) =>
                hasValidUrl(item.url) ? (
                  <a
                    key={item.label}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    className="h-9 w-9 rounded-lg bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
                  >
                    {item.svg}
                  </a>
                ) : (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => onNavigate('/about')}
                    title={`${item.label} link can be configured by Admin in Settings`}
                    aria-label={item.label}
                    className="h-9 w-9 rounded-lg bg-slate-800/70 text-slate-500 hover:text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {item.svg}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Marketplace */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Marketplace
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Home &amp; Search
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/gaps')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Explore Local Demand Gaps
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/providers')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Verified Provider Network
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/pricing')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Provider Plans &amp; How It Works
                </button>
              </li>
            </ul>
          </div>

          {/* Company & Support */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Company &amp; Help
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/faqs')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  FAQs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/support')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Support &amp; Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/register')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Join as Customer or Provider
                </button>
              </li>
            </ul>
          </div>

          {/* Legal & Contact */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Governance &amp; Contact
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/terms')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Terms &amp; Conditions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/privacy')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              {settings.SUPPORT_EMAIL && (
                <li className="flex items-center gap-2 pt-2 text-slate-400">
                  <Mail className="h-4 w-4 shrink-0 text-blue-400" />
                  <a
                    href={`mailto:${settings.SUPPORT_EMAIL}`}
                    className="hover:text-white truncate"
                  >
                    {settings.SUPPORT_EMAIL}
                  </a>
                </li>
              )}
              <li className="flex items-center gap-2 text-slate-400">
                <Globe className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>Currency: {settings.CURRENCY_CODE}</span>
              </li>
              <li className="flex items-center gap-2 text-slate-400">
                <Share2 className="h-4 w-4 shrink-0 text-amber-400" />
                <span>Referral Attribution Active</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            &copy; {new Date().getFullYear()} {settings.PLATFORM_NAME}. All rights reserved.
          </p>
          <p>
            Verified provider credentials &amp; transparent completed-job commission model.
          </p>
        </div>
      </div>
    </footer>
  );
};
