import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  BellRing,
  CheckCircle2,
  Compass,
  FileCheck2,
  HelpCircle,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { BootstrapData, DemandGap, SearchMarketplaceResponse } from '../../types';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingSkeleton,
  StatCard,
  StatusBadge
} from '../../components/ui/CommonUI';
import { ShareButtons } from '../../components/shared/ShareButtons';

interface HomePageProps {
  bootstrap: BootstrapData | null;
  isBootstrapping: boolean;
  onNavigate: (path: string) => void;
  onToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  bootstrap,
  isBootstrapping,
  onNavigate,
  onToast
}) => {
  const { user } = useAuth();
  const [queryText, setQueryText] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [localityId, setLocalityId] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResult, setSearchResult] = useState<SearchMarketplaceResponse | null>(null);

  const [topGaps, setTopGaps] = useState<DemandGap[]>([]);
  const [loadingGaps, setLoadingGaps] = useState(true);

  useEffect(() => {
    let active = true;
    setLoadingGaps(true);
    api
      .listDemandGaps({})
      .then((gaps) => {
        if (active) setTopGaps(gaps.slice(0, 6));
      })
      .catch(() => {
        if (active) setTopGaps([]);
      })
      .finally(() => {
        if (active) setLoadingGaps(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryText.trim() && !categoryId && !localityId) {
      onToast('info', 'Enter a service keyword, category, or locality to search.');
      return;
    }
    setIsSearching(true);
    try {
      const res = await api.searchMarketplace({
        queryText: queryText.trim(),
        categoryId,
        localityId
      });
      setSearchResult(res);
      if (res.loggedSignal) {
        onToast(
          'info',
          'No verified active provider matched yet—your search was recorded as a local Demand Signal.'
        );
        // Refresh live top gaps list
        api
          .listDemandGaps({})
          .then((gaps) => setTopGaps(gaps.slice(0, 6)))
          .catch(() => {});
      }
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Search failed.');
    } finally {
      setIsSearching(false);
    }
  };

  const localities = bootstrap?.localities || [];
  const categories = bootstrap?.categories || [];
  const stats = bootstrap?.stats;

  const faqs = [
    {
      q: 'How does Local Demand Gap Finder identify missing local services?',
      a: 'Every zero-result local search and resident-submitted gap report is aggregated by service category and locality. Repeated searches, neighbour upvotes, and unfulfilled requests raise the deterministic Demand Gap Score.'
    },
    {
      q: 'What does "Verified Provider" mean?',
      a: 'Every provider in our directory undergoes a human Admin verification audit of government identity, relevant trade certifications/licenses, and confirmed locality coverage stored privately in Google Drive.'
    },
    {
      q: 'How do providers pay to join the network?',
      a: 'Providers choose a transparent subscription plan (Monthly, Quarterly, or Annual) plus a deterministic completed-job commission calculated only after a customer confirms job completion.'
    }
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* HERO SECTION */}
      <section className="relative bg-gradient-to-b from-blue-50/80 via-white to-slate-50 border-b border-slate-200 pt-10 pb-14 sm:pt-14 sm:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100/80 text-blue-800 text-xs font-semibold">
                <Sparkles className="h-3.5 w-3.5" />
                Hyperlocal Demand Intelligence &amp; Verified Service Network
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 leading-[1.12]">
                Find Reliable Local Specialists—Or Turn Missing Services Into Verified Supply.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                Stop calling unverified listings that never show up. Search our audited local
                provider network, or report services missing in your neighbourhood so we can
                recruit and verify qualified professionals for your area.
              </p>

              {/* LIVE DEMAND SEARCH FORM */}
              <Card className="p-4 sm:p-5 shadow-md border-slate-200/90">
                <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-4">
                    <label htmlFor="hero-query" className="sr-only">
                      Service needed
                    </label>
                    <div className="relative">
                      <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="hero-query"
                        type="text"
                        value={queryText}
                        onChange={(e) => setQueryText(e.target.value)}
                        placeholder="e.g., EV charger, heat pump..."
                        className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <label htmlFor="hero-category" className="sr-only">
                      Category
                    </label>
                    <select
                      id="hero-category"
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:border-blue-600 focus:outline-none"
                    >
                      <option value="">All Categories</option>
                      {categories.map((c) => (
                        <option key={c.Category_ID} value={c.Category_ID}>
                          {c.Name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <label htmlFor="hero-locality" className="sr-only">
                      Locality
                    </label>
                    <select
                      id="hero-locality"
                      value={localityId}
                      onChange={(e) => setLocalityId(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:border-blue-600 focus:outline-none"
                    >
                      <option value="">All Localities</option>
                      {localities.map((l) => (
                        <option key={l.Locality_ID} value={l.Locality_ID}>
                          {l.Name} ({l.Postal_Code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <Button
                      type="submit"
                      variant="primary"
                      isLoading={isSearching}
                      className="w-full h-full min-h-[42px]"
                    >
                      Search
                    </Button>
                  </div>
                </form>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>Zero-result searches automatically feed our local Demand Gap Radar.</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('/gaps')}
                    className="text-blue-600 font-semibold hover:underline cursor-pointer"
                  >
                    Report a missing service &rarr;
                  </button>
                </div>
              </Card>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button variant="secondary" size="lg" onClick={() => onNavigate('/gaps')}>
                  Explore Demand Gaps
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="lg" onClick={() => onNavigate('/register')}>
                  Join as Verified Provider
                </Button>
              </div>
            </div>

            {/* Clean Vector Illustration */}
            <div className="lg:col-span-5">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <svg
                  viewBox="0 0 420 320"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Hyperlocal demand radar connecting unmet neighbourhood searches to verified providers"
                >
                  <rect width="420" height="320" rx="16" fill="#F8FAFC" />
                  <circle cx="210" cy="160" r="120" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.5" strokeDasharray="6 6" />
                  <circle cx="210" cy="160" r="78" fill="#DBEAFE" opacity="0.65" />
                  <circle cx="210" cy="160" r="36" fill="#2563EB" />
                  <path d="M210 144a10 10 0 0 0-10 10c0 7.5 10 18 10 18s10-10.5 10-18a10 10 0 0 0-10-10zm0 13.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" fill="#FFFFFF" />

                  {/* Demand Signal Node Top Left */}
                  <rect x="24" y="34" width="148" height="58" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
                  <circle cx="44" cy="54" r="6" fill="#D97706" />
                  <rect x="58" y="48" width="96" height="10" rx="4" fill="#1E293B" />
                  <rect x="58" y="66" width="72" height="8" rx="4" fill="#94A3B8" />
                  <line x1="172" y1="68" x2="188" y2="128" stroke="#93C5FD" strokeWidth="2" strokeDasharray="4 4" />

                  {/* Verified Provider Node Top Right */}
                  <rect x="248" y="34" width="148" height="58" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
                  <circle cx="268" cy="54" r="6" fill="#059669" />
                  <rect x="282" y="48" width="96" height="10" rx="4" fill="#1E293B" />
                  <rect x="282" y="66" width="84" height="8" rx="4" fill="#10B981" opacity="0.5" />
                  <line x1="248" y1="68" x2="232" y2="128" stroke="#6EE7B7" strokeWidth="2" />

                  {/* Bottom Demand Score Card */}
                  <rect x="100" y="232" width="220" height="62" rx="12" fill="#FFFFFF" stroke="#CBD5E1" />
                  <rect x="118" y="248" width="110" height="10" rx="4" fill="#0F172A" />
                  <rect x="118" y="266" width="150" height="8" rx="4" fill="#64748B" />
                  <rect x="260" y="248" width="44" height="24" rx="6" fill="#DBEAFE" />
                  <text x="282" y="264" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1D4ED8">
                    SCORE
                  </text>
                </svg>
              </div>
            </div>
          </div>

          {/* LIVE SEARCH RESULTS PANEL */}
          {searchResult && (
            <div className="mt-8">
              <Card className="border-blue-200 bg-blue-50/30">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h2 className="text-lg font-bold text-slate-900">
                    Search Results ({searchResult.providers.length} Verified Provider
                    {searchResult.providers.length === 1 ? '' : 's'})
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSearchResult(null)}
                    className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    Clear Results
                  </button>
                </div>

                {searchResult.loggedSignal && (
                  <div className="mb-4">
                    <AlertBanner
                      variant="warning"
                      title="Unmet Local Service Gap Logged"
                      message="No active verified provider covers this exact combination yet. Your search incremented the Demand Gap Score so providers and admins see this neighbourhood need."
                    />
                  </div>
                )}

                {searchResult.providers.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {searchResult.providers.map((p) => (
                      <Card key={p.Provider_ID} className="flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-bold text-slate-900">{p.Business_Name}</h3>
                            <Badge tone="emerald">Verified</Badge>
                          </div>
                          <p className="mt-2 text-xs text-slate-600 line-clamp-2">{p.Bio}</p>
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {p.Locality_Names.map((loc) => (
                              <Badge key={loc} tone="blue">
                                {loc}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-xs text-slate-500 tabular-nums">
                            {p.Completed_Jobs} verified jobs
                          </span>
                          <Button
                            size="sm"
                            onClick={() => onNavigate(`/providers?id=${p.Provider_ID}`)}
                          >
                            View &amp; Request
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Want to be notified when a verified specialist joins this area?
                      </p>
                      <p className="text-xs text-slate-500">
                        Open the Demand Gap Explorer to upvote or subscribe to supply alerts.
                      </p>
                    </div>
                    <Button onClick={() => onNavigate('/gaps')}>Open Demand Gaps</Button>
                  </div>
                )}
              </Card>
            </div>
          )}
        </div>
      </section>

      {/* GENUINE LIVE MARKETPLACE COUNTERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {isBootstrapping ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((k) => (
              <Card key={k}>
                <LoadingSkeleton lines={2} />
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Verified Providers"
              value={stats ? stats.verifiedProvidersCount : 0}
              subtitle="Audited KYC & trade credentials"
              icon={<ShieldCheck className="h-5 w-5" />}
            />
            <StatCard
              label="Active Unmet Gaps"
              value={stats ? stats.unmetGapsCount : 0}
              subtitle="Localities needing specialists"
              icon={<Compass className="h-5 w-5" />}
            />
            <StatCard
              label="Total Gaps Tracked"
              value={stats ? stats.totalGapsTracked : 0}
              subtitle="Live Google Sheets telemetry"
              icon={<TrendingUp className="h-5 w-5" />}
            />
            <StatCard
              label="Confirmed Jobs"
              value={stats ? stats.confirmedCompletedJobs : 0}
              subtitle="Verified customer completions"
              icon={<CheckCircle2 className="h-5 w-5" />}
            />
          </div>
        )}
      </section>

      {/* LIVE TOP DEMAND GAPS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Top Local Demand Gaps Right Now
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Ranked deterministically by repeat local searches, neighbour upvotes, and unfulfilled requests.
            </p>
          </div>
          <Button variant="outline" onClick={() => onNavigate('/gaps')}>
            View All Gaps
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        {loadingGaps ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((k) => (
              <Card key={k}>
                <LoadingSkeleton lines={4} />
              </Card>
            ))}
          </div>
        ) : topGaps.length === 0 ? (
          <EmptyState
            title="No Demand Gaps Logged Yet"
            description="Search for a missing service above or report the first neighbourhood service gap."
            action={
              <Button onClick={() => onNavigate('/gaps')}>Report First Demand Gap</Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {topGaps.map((gap) => (
              <Card key={gap.Gap_ID} className="flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <StatusBadge status={gap.Status} />
                    <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full tabular-nums">
                      Gap Score: {gap.Gap_Score}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{gap.Service_Title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {gap.Locality_Name} &bull; {gap.Category_Name}
                    </p>
                  </div>
                  <p className="text-sm text-slate-600 line-clamp-2">{gap.Description}</p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                    <span>{gap.Search_Count} searches</span>
                    <span>{gap.Upvote_Count} upvotes</span>
                    <span>{gap.Request_Count} requests</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => onNavigate(`/gaps?id=${gap.Gap_ID}`)}
                    >
                      Inspect &amp; Upvote
                    </Button>
                    <ShareButtons
                      compact
                      title={gap.Service_Title}
                      text={`Local demand gap in ${gap.Locality_Name}`}
                      hashRoute={`/gaps?id=${gap.Gap_ID}`}
                      referralCode={user?.Referral_Code}
                    />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* HOW IT WORKS — DUAL TRACK */}
      <section className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              How Local Demand Gap Finder Works
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              A structured workflow built for both neighbourhood residents and certified local specialists.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="bg-slate-50/70">
              <div className="flex items-center gap-2 text-blue-700 font-bold text-sm uppercase tracking-wider mb-4">
                <Users className="h-4 w-4" />
                For Local Seekers &amp; Businesses
              </div>
              <ol className="space-y-4 text-sm">
                <li className="flex gap-3">
                  <span className="h-6 w-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">Search or Report a Missing Service</p>
                    <p className="text-slate-600">
                      Find verified specialists in your locality, or log an unmet service gap so neighbours can upvote it.
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="h-6 w-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">Automatic Supply Alerts &amp; Quotes</p>
                    <p className="text-slate-600">
                      Receive instant alerts when a verified provider covers your gap, then request and compare clear quotes.
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="h-6 w-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">Confirm Completion &amp; Leave Verified Reviews</p>
                    <p className="text-slate-600">
                      Ratings are accepted strictly after confirmed completed jobs—preventing fake reviews.
                    </p>
                  </div>
                </li>
              </ol>
            </Card>

            <Card className="bg-slate-50/70">
              <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm uppercase tracking-wider mb-4">
                <BadgeCheck className="h-4 w-4" />
                For Verified Service Providers
              </div>
              <ol className="space-y-4 text-sm">
                <li className="flex gap-3">
                  <span className="h-6 w-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">Spot High-Demand Localities</p>
                    <p className="text-slate-600">
                      Use the Demand Gap Radar to see exact neighbourhoods with unmet searches before investing in marketing.
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="h-6 w-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">Complete KYC Audit &amp; Activate Plan</p>
                    <p className="text-slate-600">
                      Upload trade licenses securely to earn your Verified Badge and subscribe to your target coverage tier.
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="h-6 w-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">Fulfil Local Jobs with Deterministic Commission</p>
                    <p className="text-slate-600">
                      Quote local leads, complete jobs, and settle transparent completed-job commission invoices.
                    </p>
                  </div>
                </li>
              </ol>
            </Card>
          </div>
        </div>
      </section>

      {/* TRUST & VERIFICATION + VERIFIED FEEDBACK POLICY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <FileCheck2 className="h-6 w-6 text-blue-600 mb-3" />
            <h3 className="font-bold text-slate-900">3-Point KYC Verification</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Every provider submits identity and trade credentials into private Google Drive vaults audited by a human administrator.
            </p>
          </Card>
          <Card>
            <BellRing className="h-6 w-6 text-emerald-600 mb-3" />
            <h3 className="font-bold text-slate-900">Automated Waitlist Matching</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Upvoted demand gaps automatically notify waiting residents the moment a verified specialist activates coverage.
            </p>
          </Card>
          <Card>
            <ShieldCheck className="h-6 w-6 text-amber-600 mb-3" />
            <h3 className="font-bold text-slate-900">100% Genuine Reviews Only</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              We never display synthetic testimonials. Customer reviews are published strictly from confirmed completed jobs on provider pages.
            </p>
          </Card>
        </div>

        {/* FAQs */}
        <Card>
          <div className="flex items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-blue-600" />
              <h2 className="text-xl font-bold text-slate-900">Frequently Asked Questions</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/faqs')}
              className="text-sm font-semibold text-blue-600 hover:underline cursor-pointer"
            >
              All FAQs &rarr;
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {faqs.map((f) => (
              <div key={f.q} className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">{f.q}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* CONVERSION CTA BANNER */}
        <div className="rounded-2xl bg-slate-900 text-white p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold">
              Ready to Close Local Service Gaps?
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              Report an underserved service in your neighbourhood or apply to become a verified provider in high-demand zones.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Button variant="primary" size="lg" onClick={() => onNavigate('/gaps')}>
              Report Demand Gap
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="bg-white/10 text-white border-white/25 hover:bg-white/20"
              onClick={() => onNavigate('/pricing')}
            >
              View Provider Plans
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};
