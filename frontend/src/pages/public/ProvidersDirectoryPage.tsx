import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  FileCheck,
  MapPin,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { formatDateOnly, getStoredAttribution } from '../../config/appConfig';
import { BootstrapData, ProviderDetailResponse, PublicProvider } from '../../types';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingSkeleton,
  Modal
} from '../../components/ui/CommonUI';
import { ShareButtons } from '../../components/shared/ShareButtons';

interface ProvidersDirectoryPageProps {
  bootstrap: BootstrapData | null;
  selectedProviderId: string;
  initialGapId?: string;
  onNavigate: (path: string) => void;
  onToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const ProvidersDirectoryPage: React.FC<ProvidersDirectoryPageProps> = ({
  bootstrap,
  selectedProviderId,
  initialGapId = '',
  onNavigate,
  onToast
}) => {
  const { isAuthenticated, user } = useAuth();
  const [providers, setProviders] = useState<PublicProvider[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [localityId, setLocalityId] = useState('');
  const [onlyActiveSub, setOnlyActiveSub] = useState(false);

  const [detail, setDetail] = useState<ProviderDetailResponse | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Request Service Modal state
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [targetProvider, setTargetProvider] = useState<PublicProvider | null>(null);
  const [reqTitle, setReqTitle] = useState('');
  const [reqCategoryId, setReqCategoryId] = useState('');
  const [reqLocalityId, setReqLocalityId] = useState('');
  const [reqDescription, setReqDescription] = useState('');
  const [reqScheduledDate, setReqScheduledDate] = useState('');
  const [reqGapId, setReqGapId] = useState(initialGapId);
  const [isSubmittingReq, setIsSubmittingReq] = useState(false);
  const [isClarifyingScope, setIsClarifyingScope] = useState(false);

  const loadProviders = useCallback(async () => {
    setLoading(true);
    try {
      const list = await api.listPublicProviders({
        search: search.trim() || undefined,
        categoryId: categoryId || undefined,
        localityId: localityId || undefined,
        onlyActiveSub: onlyActiveSub || undefined
      });
      setProviders(list);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to load providers.');
    } finally {
      setLoading(false);
    }
  }, [search, categoryId, localityId, onlyActiveSub, onToast]);

  useEffect(() => {
    if (!selectedProviderId) {
      setDetail(null);
      loadProviders();
    }
  }, [selectedProviderId, loadProviders]);

  useEffect(() => {
    if (!selectedProviderId) return;
    let active = true;
    setLoadingDetail(true);
    api
      .getPublicProviderDetail(selectedProviderId)
      .then((res) => {
        if (active) setDetail(res);
      })
      .catch((err) => {
        if (active) {
          onToast('error', err instanceof Error ? err.message : 'Provider profile not found.');
          onNavigate('/providers');
        }
      })
      .finally(() => {
        if (active) setLoadingDetail(false);
      });
    return () => {
      active = false;
    };
  }, [selectedProviderId, onNavigate, onToast]);

  const openRequestModal = (prv: PublicProvider) => {
    if (!isAuthenticated) {
      onToast('info', 'Please sign in or register to request a quote from a verified provider.');
      onNavigate('/login');
      return;
    }
    setTargetProvider(prv);
    setReqCategoryId(prv.Category_IDs[0] || '');
    setReqLocalityId(prv.Locality_IDs[0] || user?.Locality || '');
    setReqGapId(initialGapId);
    setIsRequestModalOpen(true);
  };

  const handleClarifyWithAi = async () => {
    if (!reqTitle.trim()) {
      onToast('info', 'Enter a brief title first so the assistant can clarify your request.');
      return;
    }
    setIsClarifyingScope(true);
    try {
      const catObj = bootstrap?.categories.find((c) => c.Category_ID === reqCategoryId);
      const res = await api.clarifyServiceScope({
        title: reqTitle.trim(),
        description: reqDescription.trim(),
        categoryName: catObj ? catObj.Name : ''
      });
      setReqDescription(res.improvedDescription);
      onToast('success', res.usedAi ? 'AI scope improved with technician checklist.' : 'Checklist template applied.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Could not clarify scope.');
    } finally {
      setIsClarifyingScope(false);
    }
  };

  const handleSubmitServiceRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetProvider) return;
    if (!reqTitle.trim() || !reqCategoryId || !reqLocalityId || !reqDescription.trim()) {
      onToast('error', 'Title, category, locality, and scope description are required.');
      return;
    }
    setIsSubmittingReq(true);
    try {
      const attribution = getStoredAttribution();
      await api.createServiceRequest({
        providerId: targetProvider.Provider_ID,
        categoryId: reqCategoryId,
        localityId: reqLocalityId,
        gapId: reqGapId || undefined,
        title: reqTitle.trim(),
        description: reqDescription.trim(),
        scheduledDate: reqScheduledDate || undefined,
        utmSource: attribution.utmSource,
        utmCampaign: attribution.utmCampaign
      });
      setIsRequestModalOpen(false);
      setReqTitle('');
      setReqDescription('');
      setReqScheduledDate('');
      onToast('success', 'Service request submitted! The provider has been notified to send a quote.');
      onNavigate('/dashboard/customer');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to submit service request.');
    } finally {
      setIsSubmittingReq(false);
    }
  };

  const categories = bootstrap?.categories || [];
  const localities = bootstrap?.localities || [];

  // DEEP-LINKED PROVIDER DETAIL VIEW
  if (selectedProviderId) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <button
          type="button"
          onClick={() => onNavigate('/providers')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Verified Directory
        </button>

        {loadingDetail || !detail ? (
          <Card>
            <LoadingSkeleton lines={6} />
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-6">
              <Card className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                        {detail.provider.Business_Name}
                      </h1>
                      <Badge tone="emerald">
                        <ShieldCheck className="h-3.5 w-3.5 inline mr-1" />
                        KYC Verified
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500">
                      Member since {formatDateOnly(detail.provider.Updated_At)}
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="flex items-center justify-end gap-1 text-amber-500">
                      <Star className="h-4 w-4 fill-current" />
                      <span className="text-base font-bold text-slate-900 tabular-nums">
                        {detail.provider.Avg_Rating > 0 ? detail.provider.Avg_Rating.toFixed(1) : 'New'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {detail.provider.Completed_Jobs} verified jobs
                    </p>
                  </div>
                </div>

                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    About the Provider
                  </h2>
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                    {detail.provider.Bio}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Covered Categories
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {detail.provider.Category_Names.map((cat) => (
                        <Badge key={cat} tone="blue">
                          {cat}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Covered Localities
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {detail.provider.Locality_Names.map((loc) => (
                        <Badge key={loc} tone="neutral">
                          <MapPin className="h-3 w-3 inline mr-1 text-slate-400" />
                          {loc}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => openRequestModal(detail.provider)}
                  >
                    <Send className="h-4 w-4" />
                    Request a Service Quote
                  </Button>

                  <ShareButtons
                    title={`Verified Specialist: ${detail.provider.Business_Name}`}
                    text={`Check out ${detail.provider.Business_Name} on Local Demand Gap Finder`}
                    hashRoute={`/providers?id=${detail.provider.Provider_ID}`}
                    referralCode={user?.Referral_Code}
                  />
                </div>
              </Card>

              {/* VERIFIED REVIEWS SECTION (No Fake Testimonials Policy) */}
              <Card className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-blue-600" />
                    <h2 className="text-lg font-bold text-slate-900">
                      Verified Customer Reviews ({detail.verifiedReviews.length})
                    </h2>
                  </div>
                  <span className="text-xs text-slate-500">
                    Logged strictly from confirmed completed jobs
                  </span>
                </div>

                {detail.verifiedReviews.length === 0 ? (
                  <EmptyState
                    title="No Customer Reviews Logged Yet"
                    description="Reviews appear here strictly after genuine completed jobs confirmed by local seekers."
                  />
                ) : (
                  <div className="space-y-3">
                    {detail.verifiedReviews.map((rev) => (
                      <div
                        key={rev.Request_ID}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-900">
                              {rev.Reviewer_Display}
                            </span>
                            <span className="text-xs text-slate-500">
                              &bull; {rev.Service_Title}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-amber-500">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`h-3.5 w-3.5 ${
                                  i < rev.Rating ? 'fill-current' : 'text-slate-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        {rev.Review && (
                          <p className="text-sm text-slate-700 leading-relaxed italic">
                            &ldquo;{rev.Review}&rdquo;
                          </p>
                        )}
                        <p className="text-[11px] text-slate-400">
                          Job completed on {formatDateOnly(rev.Completed_At)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            {/* Sidebar: Trust Standards & Related Providers */}
            <div className="lg:col-span-4 space-y-6">
              <Card className="space-y-3 bg-emerald-50/40 border-emerald-200">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                  <ShieldCheck className="h-4 w-4" />
                  Our Verification Standard
                </div>
                <ul className="space-y-2 text-xs text-slate-700">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Government photo ID and legal trading entity audited.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Trade certificates &amp; insurance validated in private Drive vaults.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Coverage bounds confirmed for listed postal codes.</span>
                  </li>
                </ul>
              </Card>

              <Card className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Related Local Specialists</h3>
                {detail.relatedProviders.length === 0 ? (
                  <p className="text-xs text-slate-500">No other specialists in this zone yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {detail.relatedProviders.map((other) => (
                      <button
                        key={other.Provider_ID}
                        type="button"
                        onClick={() => onNavigate(`/providers?id=${other.Provider_ID}`)}
                        className="w-full text-left p-3 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-900 truncate">
                            {other.Business_Name}
                          </span>
                          <span className="text-xs text-slate-500 tabular-nums">
                            {other.Completed_Jobs} jobs
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {other.Category_Names.join(', ')}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          </div>
        )}
      </div>
    );
  }

  // MAIN PROVIDER DIRECTORY VIEW
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Verified Provider Network
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse trade-certified local specialists audited for reliability and neighbourhood coverage.
          </p>
        </div>
        <Button variant="outline" onClick={() => onNavigate('/register')}>
          Join Network as a Provider
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by business name or skill..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:border-blue-600 focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.Category_ID} value={c.Category_ID}>
                {c.Name}
              </option>
            ))}
          </select>
          <select
            value={localityId}
            onChange={(e) => setLocalityId(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:border-blue-600 focus:outline-none"
          >
            <option value="">All Localities</option>
            {localities.map((l) => (
              <option key={l.Locality_ID} value={l.Locality_ID}>
                {l.Name} ({l.Postal_Code})
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 border border-slate-300 rounded-lg cursor-pointer bg-white">
            <input
              type="checkbox"
              checked={onlyActiveSub}
              onChange={(e) => setOnlyActiveSub(e.target.checked)}
              className="rounded text-blue-600"
            />
            <span>Active Subscribers Only</span>
          </label>
        </div>
      </Card>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <LoadingSkeleton lines={4} />
            </Card>
          ))}
        </div>
      ) : providers.length === 0 ? (
        <EmptyState
          title="No Verified Providers Found"
          description="Try adjusting your filters or report an unmet Demand Gap to help us recruit verified specialists for your area."
          action={<Button onClick={() => onNavigate('/gaps')}>View Demand Gaps</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {providers.map((p) => (
            <Card key={p.Provider_ID} className="flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <Badge tone="emerald">
                    <ShieldCheck className="h-3 w-3 inline mr-1" />
                    Verified
                  </Badge>
                  <div className="flex items-center gap-1 text-xs font-semibold text-slate-700 tabular-nums">
                    <Star className="h-3.5 w-3.5 text-amber-500 fill-current" />
                    {p.Avg_Rating > 0 ? p.Avg_Rating.toFixed(1) : 'New'}
                  </div>
                </div>

                <div>
                  <h2 className="text-base font-bold text-slate-900">{p.Business_Name}</h2>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {p.Category_Names.map((cat) => (
                      <span
                        key={cat}
                        className="text-[11px] font-medium text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2">{p.Bio}</p>

                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{p.Locality_Names.join(', ')}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-500 tabular-nums">
                  {p.Completed_Jobs} verified jobs
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onNavigate(`/providers?id=${p.Provider_ID}`)}
                  >
                    Profile
                  </Button>
                  <Button size="sm" variant="primary" onClick={() => openRequestModal(p)}>
                    Request Quote
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* REQUEST SERVICE MODAL */}
      <Modal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        title={`Request a Service Quote from ${targetProvider?.Business_Name || 'Provider'}`}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSubmitServiceRequest} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Job Title / Service Needed *
            </label>
            <input
              type="text"
              required
              value={reqTitle}
              onChange={(e) => setReqTitle(e.target.value)}
              placeholder="e.g., Install 50A EV Charger in Attached Garage"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Category *
              </label>
              <select
                required
                value={reqCategoryId}
                onChange={(e) => setReqCategoryId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c.Category_ID} value={c.Category_ID}>
                    {c.Name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Locality *
              </label>
              <select
                required
                value={reqLocalityId}
                onChange={(e) => setReqLocalityId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              >
                <option value="">Select Locality</option>
                {localities.map((l) => (
                  <option key={l.Locality_ID} value={l.Locality_ID}>
                    {l.Name} ({l.Postal_Code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium text-slate-700">
                Job Description &amp; Scope Details *
              </label>
              <button
                type="button"
                onClick={handleClarifyWithAi}
                disabled={isClarifyingScope}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="h-3 w-3" />
                {isClarifyingScope ? 'Clarifying...' : 'Clarify with AI Scope Helper'}
              </button>
            </div>
            <textarea
              rows={4}
              required
              value={reqDescription}
              onChange={(e) => setReqDescription(e.target.value)}
              placeholder="Describe what needs to be done, urgency, equipment models, and site access details..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Preferred Date (Optional)
            </label>
            <input
              type="date"
              value={reqScheduledDate}
              onChange={(e) => setReqScheduledDate(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setIsRequestModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmittingReq}>
              Send Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
