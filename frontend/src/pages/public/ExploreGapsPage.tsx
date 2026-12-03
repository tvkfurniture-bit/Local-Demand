import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  BellRing,
  CheckCircle2,
  MapPin,
  Plus,
  Search,
  ThumbsUp,
  TrendingUp
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { BootstrapData, DemandGap, GapDetailResponse } from '../../types';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingSkeleton,
  Modal,
  StatusBadge
} from '../../components/ui/CommonUI';
import { ShareButtons } from '../../components/shared/ShareButtons';

interface ExploreGapsPageProps {
  bootstrap: BootstrapData | null;
  selectedGapId: string;
  onNavigate: (path: string) => void;
  onToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const ExploreGapsPage: React.FC<ExploreGapsPageProps> = ({
  bootstrap,
  selectedGapId,
  onNavigate,
  onToast
}) => {
  const { isAuthenticated, user } = useAuth();
  const [gaps, setGaps] = useState<DemandGap[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [localityId, setLocalityId] = useState('');
  const [status, setStatus] = useState('');

  const [detail, setDetail] = useState<GapDetailResponse | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [isReportOpen, setIsReportOpen] = useState(false);
  const [reportTitle, setReportTitle] = useState('');
  const [reportCategoryId, setReportCategoryId] = useState('');
  const [reportLocalityId, setReportLocalityId] = useState('');
  const [reportDesc, setReportDesc] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);
  const [upvotingId, setUpvotingId] = useState('');

  const loadGaps = useCallback(async () => {
    setLoading(true);
    try {
      const list = await api.listDemandGaps({
        search: search.trim() || undefined,
        categoryId: categoryId || undefined,
        localityId: localityId || undefined,
        status: status || undefined
      });
      setGaps(list);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to load demand gaps.');
    } finally {
      setLoading(false);
    }
  }, [search, categoryId, localityId, status, onToast]);

  useEffect(() => {
    if (!selectedGapId) {
      setDetail(null);
      loadGaps();
    }
  }, [selectedGapId, loadGaps]);

  useEffect(() => {
    if (!selectedGapId) return;
    let active = true;
    setLoadingDetail(true);
    api
      .getGapDetails(selectedGapId)
      .then((res) => {
        if (active) setDetail(res);
      })
      .catch((err) => {
        if (active) {
          onToast('error', err instanceof Error ? err.message : 'Demand gap not found.');
          onNavigate('/gaps');
        }
      })
      .finally(() => {
        if (active) setLoadingDetail(false);
      });
    return () => {
      active = false;
    };
  }, [selectedGapId, onNavigate, onToast]);

  const handleUpvote = async (gapId: string) => {
    if (!isAuthenticated) {
      onToast('info', 'Please log in or register to upvote and receive supply alerts.');
      onNavigate('/login');
      return;
    }
    setUpvotingId(gapId);
    try {
      const res = await api.toggleUpvoteGap(gapId);
      onToast(
        'success',
        res.upvoted
          ? 'Upvoted! You will be alerted when a verified provider covers this gap.'
          : 'Upvote removed from your watchlist.'
      );
      if (selectedGapId === gapId) {
        const refreshed = await api.getGapDetails(gapId);
        setDetail(refreshed);
      } else {
        await loadGaps();
      }
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Could not update upvote.');
    } finally {
      setUpvotingId('');
    }
  };

  const handleOpenReport = () => {
    if (!isAuthenticated) {
      onToast('info', 'Please sign in to report a missing local service.');
      onNavigate('/login');
      return;
    }
    setIsReportOpen(true);
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTitle.trim() || !reportCategoryId || !reportLocalityId) {
      onToast('error', 'Service title, category, and locality are required.');
      return;
    }
    setSubmittingReport(true);
    try {
      const res = await api.reportDemandGap({
        serviceTitle: reportTitle.trim(),
        categoryId: reportCategoryId,
        localityId: reportLocalityId,
        description: reportDesc.trim()
      });
      setIsReportOpen(false);
      setReportTitle('');
      setReportDesc('');
      onToast(
        'success',
        res.mergedIntoExisting
          ? 'A matching local gap already existed—we added your upvote and alert subscription!'
          : 'New local Demand Gap recorded and added to your watchlist.'
      );
      await loadGaps();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to submit demand gap.');
    } finally {
      setSubmittingReport(false);
    }
  };

  const categories = bootstrap?.categories || [];
  const localities = bootstrap?.localities || [];

  // DEEP-LINKED GAP DETAIL VIEW
  if (selectedGapId) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <button
          type="button"
          onClick={() => onNavigate('/gaps')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Demand Gaps
        </button>

        {loadingDetail || !detail ? (
          <Card>
            <LoadingSkeleton lines={6} />
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-6">
              <Card className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={detail.gap.Status} />
                    {detail.gap.AI_Cluster_Label && (
                      <Badge tone="blue">{detail.gap.AI_Cluster_Label}</Badge>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-800 text-xs font-bold tabular-nums">
                    <TrendingUp className="h-3.5 w-3.5" />
                    Demand Gap Score: {detail.gap.Gap_Score}
                  </span>
                </div>

                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                    {detail.gap.Service_Title}
                  </h1>
                  <p className="mt-1.5 text-sm text-slate-600 flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-blue-600" />
                    {detail.gap.Locality_Name} &bull; {detail.gap.Category_Name}
                  </p>
                </div>

                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  {detail.gap.Description}
                </p>

                <div className="grid grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
                  <div>
                    <p className="text-xl font-bold text-slate-900 tabular-nums">
                      {detail.gap.Search_Count}
                    </p>
                    <p className="text-xs text-slate-500">Searches</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-slate-900 tabular-nums">
                      {detail.gap.Upvote_Count}
                    </p>
                    <p className="text-xs text-slate-500">Neighbour Upvotes</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-slate-900 tabular-nums">
                      {detail.gap.Request_Count}
                    </p>
                    <p className="text-xs text-slate-500">Service Requests</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
                  <Button
                    variant={detail.gap.User_Has_Upvoted ? 'secondary' : 'primary'}
                    isLoading={upvotingId === detail.gap.Gap_ID}
                    onClick={() => handleUpvote(detail.gap.Gap_ID)}
                  >
                    <ThumbsUp className="h-4 w-4" />
                    {detail.gap.User_Has_Upvoted
                      ? 'Upvoted & Watching'
                      : 'Upvote & Notify Me on Supply'}
                  </Button>

                  <ShareButtons
                    title={`Need ${detail.gap.Service_Title} in ${detail.gap.Locality_Name}`}
                    text="Upvote this local demand gap so verified providers cover our neighbourhood."
                    hashRoute={`/gaps?id=${detail.gap.Gap_ID}`}
                    referralCode={user?.Referral_Code}
                  />
                </div>
              </Card>

              {/* Verified Providers Covering This Gap */}
              <Card className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900">
                  Verified Providers Available for This Service &amp; Locality (
                  {detail.availableProviders.length})
                </h2>
                {detail.availableProviders.length === 0 ? (
                  <AlertBanner
                    variant="info"
                    title="Recruiting Verified Supply"
                    message="No active verified provider covers this exact service and locality yet. Upvote above to receive an automated email and dashboard alert as soon as one is verified."
                  />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {detail.availableProviders.map((prv) => (
                      <Card key={prv.Provider_ID} className="bg-slate-50/70">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-bold text-slate-900">{prv.Business_Name}</h3>
                          <Badge tone="emerald">Verified</Badge>
                        </div>
                        <p className="mt-2 text-xs text-slate-600 line-clamp-2">{prv.Bio}</p>
                        <div className="mt-4 flex items-center justify-between">
                          <span className="text-xs text-slate-500 tabular-nums">
                            {prv.Completed_Jobs} jobs &bull;{' '}
                            {prv.Avg_Rating > 0 ? `${prv.Avg_Rating}/5` : 'New'}
                          </span>
                          <Button
                            size="sm"
                            onClick={() =>
                              onNavigate(`/providers?id=${prv.Provider_ID}&gapId=${detail.gap.Gap_ID}`)
                            }
                          >
                            Request Quote
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            {/* Sidebar: Eligibility & Related Gaps */}
            <div className="lg:col-span-4 space-y-6">
              <Card className="space-y-3 bg-blue-50/40 border-blue-200">
                <div className="flex items-center gap-2 text-blue-800 font-bold text-sm">
                  <BellRing className="h-4 w-4" />
                  How Gap Alerts &amp; Eligibility Work
                </div>
                <ul className="space-y-2 text-xs text-slate-700">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      Any resident or business in {detail.gap.Locality_Name} can upvote once.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      Providers with matching credentials can apply to cover this gap immediately.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      Share this page with neighbours to increase the Demand Gap Score.
                    </span>
                  </li>
                </ul>
                <Button
                  variant="outline"
                  className="w-full mt-2"
                  onClick={() => onNavigate('/register')}
                >
                  Offer This Service as a Provider
                </Button>
              </Card>

              <Card className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Related Local Gaps</h3>
                {detail.relatedGaps.length === 0 ? (
                  <p className="text-xs text-slate-500">No related gaps found yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {detail.relatedGaps.map((rel) => (
                      <button
                        key={rel.Gap_ID}
                        type="button"
                        onClick={() => onNavigate(`/gaps?id=${rel.Gap_ID}`)}
                        className="w-full text-left p-3 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-900 truncate">
                            {rel.Service_Title}
                          </span>
                          <span className="text-xs font-bold text-blue-700 tabular-nums">
                            {rel.Gap_Score}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {rel.Locality_Name}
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

  // MAIN DEMAND GAPS EXPLORER VIEW
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Local Demand Gap Explorer
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Discover underserved local services, upvote gaps in your neighbourhood, or report a missing service.
          </p>
        </div>
        <Button variant="primary" onClick={handleOpenReport}>
          <Plus className="h-4 w-4" />
          Report Missing Service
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
              placeholder="Filter by keyword..."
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
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:border-blue-600 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="Unmet">Unmet</option>
            <option value="Recruiting">Recruiting</option>
            <option value="Supply_Available">Supply Available</option>
            <option value="Resolved">Resolved</option>
          </select>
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
      ) : gaps.length === 0 ? (
        <EmptyState
          title="No Matching Demand Gaps Found"
          description="Try clearing your filters or report a missing service in your locality."
          action={<Button onClick={handleOpenReport}>Report Missing Service</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {gaps.map((gap) => (
            <Card key={gap.Gap_ID} className="flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <StatusBadge status={gap.Status} />
                  <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full tabular-nums">
                    Score: {gap.Gap_Score}
                  </span>
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">{gap.Service_Title}</h2>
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
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant={gap.User_Has_Upvoted ? 'secondary' : 'outline'}
                      isLoading={upvotingId === gap.Gap_ID}
                      onClick={() => handleUpvote(gap.Gap_ID)}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      {gap.User_Has_Upvoted ? 'Upvoted' : 'Upvote'}
                    </Button>
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => onNavigate(`/gaps?id=${gap.Gap_ID}`)}
                    >
                      Details
                    </Button>
                  </div>
                </div>
                <ShareButtons
                  compact
                  title={gap.Service_Title}
                  text={`Local demand gap in ${gap.Locality_Name}`}
                  hashRoute={`/gaps?id=${gap.Gap_ID}`}
                  referralCode={user?.Referral_Code}
                />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Report New Demand Gap Modal */}
      <Modal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        title="Report an Unmet Local Service Gap"
      >
        <form onSubmit={handleSubmitReport} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Service Needed *
            </label>
            <input
              type="text"
              required
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              placeholder="e.g., Certified Level-2 EV Wallbox Installer"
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
                value={reportCategoryId}
                onChange={(e) => setReportCategoryId(e.target.value)}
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
                value={reportLocalityId}
                onChange={(e) => setReportLocalityId(e.target.value)}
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
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Why is this hard to find reliably?
            </label>
            <textarea
              rows={3}
              value={reportDesc}
              onChange={(e) => setReportDesc(e.target.value)}
              placeholder="Describe typical wait times, missing certifications, or quality gaps in your area..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setIsReportOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={submittingReport}>
              Submit Demand Gap
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
