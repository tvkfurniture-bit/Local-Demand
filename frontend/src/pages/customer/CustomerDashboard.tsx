import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  ListOrdered,
  MapPin,
  MessageSquare,
  Share2,
  Star,
  User,
  XCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../config/appConfig';
import {
  BootstrapData,
  DemandGap,
  NotificationItem,
  ServiceRequest
} from '../../types';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  DataTable,
  EmptyState,
  LoadingSkeleton,
  Modal,
  StatCard,
  StatusBadge,
  TableColumn
} from '../../components/ui/CommonUI';
import { ShareButtons } from '../../components/shared/ShareButtons';

interface CustomerDashboardProps {
  bootstrap: BootstrapData | null;
  onNavigate: (path: string) => void;
  onToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const CustomerDashboard: React.FC<CustomerDashboardProps> = ({
  bootstrap,
  onNavigate,
  onToast
}) => {
  const { user, referralStats, unreadNotifications, refreshMe, setUnreadNotifications } = useAuth();
  const [activeTab, setActiveTab] = useState<'requests' | 'watchlist' | 'notifications' | 'referrals' | 'profile'>('requests');

  // Requests state
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(true);

  // Watchlist state
  const [watchlist, setWatchlist] = useState<DemandGap[]>([]);
  const [loadingWatchlist, setLoadingWatchlist] = useState(false);

  // Notifications state
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);

  // Completion confirmation modal
  const [confirmModalReq, setConfirmModalReq] = useState<ServiceRequest | null>(null);
  const [rating, setRating] = useState<number>(5);
  const [review, setReview] = useState('');
  const [isSubmittingCompletion, setIsSubmittingCompletion] = useState(false);

  // Cancel/Dispute dialog
  const [exceptionReq, setExceptionReq] = useState<{ req: ServiceRequest; action: 'cancel' | 'dispute' } | null>(null);
  const [exceptionReason, setExceptionReason] = useState('');
  const [isSubmittingException, setIsSubmittingException] = useState(false);

  // Profile update
  const [fullName, setFullName] = useState(user?.Full_Name || '');
  const [phone, setPhone] = useState(user?.Phone || '');
  const [localityId, setLocalityId] = useState(user?.Locality || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const currencySymbol = bootstrap?.settings.CURRENCY_SYMBOL || '$';

  const loadRequests = useCallback(async () => {
    setLoadingRequests(true);
    try {
      const data = await api.getMyCustomerRequests();
      setRequests(data);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to load service requests.');
    } finally {
      setLoadingRequests(false);
    }
  }, [onToast]);

  const loadWatchlist = useCallback(async () => {
    setLoadingWatchlist(true);
    try {
      const data = await api.getMyWatchlist();
      setWatchlist(data);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to load watchlist.');
    } finally {
      setLoadingWatchlist(false);
    }
  }, [onToast]);

  const loadNotifications = useCallback(async () => {
    setLoadingNotifs(true);
    try {
      const res = await api.getMyNotifications();
      setNotifications(res.items);
      setUnreadNotifications(res.unreadCount);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to load notifications.');
    } finally {
      setLoadingNotifs(false);
    }
  }, [onToast, setUnreadNotifications]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  useEffect(() => {
    if (activeTab === 'watchlist') loadWatchlist();
    if (activeTab === 'notifications') loadNotifications();
  }, [activeTab, loadWatchlist, loadNotifications]);

  const handleAcceptQuote = async (requestId: string) => {
    try {
      await api.acceptQuote(requestId);
      onToast('success', 'Quote accepted! The provider has been notified to begin work.');
      await loadRequests();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Could not accept quote.');
    }
  };

  const handleConfirmCompletion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmModalReq) return;
    setIsSubmittingCompletion(true);
    try {
      await api.customerConfirmCompletion({
        requestId: confirmModalReq.Request_ID,
        rating,
        review: review.trim() || undefined
      });
      onToast('success', 'Job completion confirmed and verified rating recorded. Thank you!');
      setConfirmModalReq(null);
      setReview('');
      await loadRequests();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to confirm completion.');
    } finally {
      setIsSubmittingCompletion(false);
    }
  };

  const handleExceptionSubmit = async () => {
    if (!exceptionReq) return;
    setIsSubmittingException(true);
    try {
      await api.updateJobExceptionStatus({
        requestId: exceptionReq.req.Request_ID,
        action: exceptionReq.action,
        reason: exceptionReason.trim() || undefined
      });
      onToast(
        'success',
        exceptionReq.action === 'cancel'
          ? 'Service request cancelled.'
          : 'Dispute submitted. A platform administrator will review the job.'
      );
      setExceptionReq(null);
      setExceptionReason('');
      await loadRequests();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to update request.');
    } finally {
      setIsSubmittingException(false);
    }
  };

  const handleMarkNotifRead = async (notifId: string) => {
    try {
      await api.markNotificationRead(notifId);
      setNotifications((prev) =>
        prev.map((n) => (n.Notif_ID === notifId ? { ...n, Is_Read: true } : n))
      );
      setUnreadNotifications(Math.max(0, unreadNotifications - 1));
    } catch {
      // Non-fatal
    }
  };

  const handleMarkAllNotifsRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, Is_Read: true })));
      setUnreadNotifications(0);
      onToast('success', 'All notifications marked as read.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to update notifications.');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.updateMyAccount({
        fullName: fullName.trim(),
        phone: phone.trim() || undefined,
        localityId: localityId || undefined
      });
      await refreshMe();
      onToast('success', 'Profile details updated.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const requestColumns: TableColumn<ServiceRequest>[] = [
    {
      key: 'Title',
      header: 'Service Request',
      render: (r) => (
        <div className="space-y-1">
          <p className="font-bold text-slate-900">{r.Title}</p>
          <p className="text-xs text-slate-500">
            {r.Category_Name} &bull; {r.Locality_Name}
          </p>
          <p className="text-xs text-slate-400 font-mono">ID: {r.Request_ID}</p>
        </div>
      )
    },
    {
      key: 'Provider',
      header: 'Provider',
      render: (r) => (
        <button
          type="button"
          onClick={() => onNavigate(`/providers?id=${r.Provider_ID}`)}
          className="text-blue-600 font-semibold hover:underline cursor-pointer"
        >
          {r.Provider_Name || r.Provider_ID}
        </button>
      )
    },
    {
      key: 'Status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.Status} />
    },
    {
      key: 'Amount',
      header: 'Quote / Final',
      render: (r) => (
        <div className="tabular-nums">
          <p className="font-bold text-slate-900">
            {r.Final_Amount > 0
              ? formatCurrency(r.Final_Amount, currencySymbol)
              : r.Quoted_Amount > 0
              ? formatCurrency(r.Quoted_Amount, currencySymbol)
              : 'Awaiting Quote'}
          </p>
          {r.Scheduled_Date && (
            <p className="text-[11px] text-slate-500">Date: {r.Scheduled_Date}</p>
          )}
        </div>
      )
    },
    {
      key: 'Actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex flex-wrap gap-1.5 items-center">
          {r.Status === 'Quoted' && (
            <Button size="sm" variant="primary" onClick={() => handleAcceptQuote(r.Request_ID)}>
              Accept Quote
            </Button>
          )}

          {r.Status === 'Provider_Completed' && (
            <Button
              size="sm"
              variant="primary"
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={() => {
                setConfirmModalReq(r);
                setRating(5);
                setReview('');
              }}
            >
              Confirm Completion
            </Button>
          )}

          {['Pending_Quote', 'Quoted', 'Accepted'].includes(r.Status) && (
            <Button
              size="sm"
              variant="outline"
              className="text-rose-600 hover:bg-rose-50"
              onClick={() => setExceptionReq({ req: r, action: 'cancel' })}
            >
              Cancel
            </Button>
          )}

          {['In_Progress', 'Provider_Completed'].includes(r.Status) && (
            <Button
              size="sm"
              variant="outline"
              className="text-amber-700 hover:bg-amber-50"
              onClick={() => setExceptionReq({ req: r, action: 'dispute' })}
            >
              Dispute
            </Button>
          )}
        </div>
      )
    }
  ];

  const pendingConfirmCount = requests.filter((r) => r.Status === 'Provider_Completed').length;
  const activeQuotesCount = requests.filter((r) => r.Status === 'Quoted').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* HEADER & WELCOME */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Welcome, {user?.Full_Name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your local service requests, demand watchlist, and verified completed jobs.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => onNavigate('/gaps')}>
            <Compass className="h-4 w-4" />
            Explore Demand Gaps
          </Button>
          <Button variant="primary" onClick={() => onNavigate('/providers')}>
            Find Verified Providers
          </Button>
        </div>
      </div>

      {/* QUICK STATS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Requests"
          value={requests.length}
          subtitle="All lifetime service jobs"
          icon={<ListOrdered className="h-5 w-5" />}
        />
        <StatCard
          label="Open Quotes"
          value={activeQuotesCount}
          subtitle="Awaiting your review"
          icon={<Clock className="h-5 w-5" />}
        />
        <StatCard
          label="Needs Confirmation"
          value={pendingConfirmCount}
          subtitle="Provider marked complete"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
        <StatCard
          label="Unread Alerts"
          value={unreadNotifications}
          subtitle="In-app notification updates"
          icon={<Bell className="h-5 w-5" />}
        />
      </div>

      {/* TABS */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-6 overflow-x-auto" aria-label="Customer Tabs">
          {[
            { id: 'requests', label: `My Service Requests (${requests.length})` },
            { id: 'watchlist', label: `Demand Watchlist (${watchlist.length})` },
            {
              id: 'notifications',
              label: `Notifications ${unreadNotifications > 0 ? `(${unreadNotifications})` : ''}`
            },
            { id: 'referrals', label: 'Refer & Share' },
            { id: 'profile', label: 'Account Profile' }
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`py-3 px-1 border-b-2 font-medium text-sm whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* TAB CONTENT */}

      {/* 1. REQUESTS */}
      {activeTab === 'requests' && (
        <div className="space-y-4">
          {pendingConfirmCount > 0 && (
            <AlertBanner
              variant="warning"
              title="Action Required: Job Completion"
              message={`You have ${pendingConfirmCount} job(s) marked complete by your provider. Confirm completion to release verified ratings.`}
            />
          )}

          {loadingRequests ? (
            <Card>
              <LoadingSkeleton lines={5} />
            </Card>
          ) : (
            <DataTable
              columns={requestColumns}
              data={requests}
              rowKey={(r) => r.Request_ID}
              emptyTitle="No Service Requests Yet"
              emptyDescription="Search verified providers in your locality to request your first service quote."
            />
          )}
        </div>
      )}

      {/* 2. WATCHLIST */}
      {activeTab === 'watchlist' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-600">
              Demand Gaps you reported or upvoted. You will be alerted the moment verified supply enters this locality.
            </p>
            <Button size="sm" onClick={() => onNavigate('/gaps')}>
              Explore More Gaps
            </Button>
          </div>

          {loadingWatchlist ? (
            <Card>
              <LoadingSkeleton lines={4} />
            </Card>
          ) : watchlist.length === 0 ? (
            <EmptyState
              title="Your Watchlist is Empty"
              description="Upvote unmet service gaps in your neighbourhood to receive automated supply alerts."
              action={<Button onClick={() => onNavigate('/gaps')}>Browse Demand Gaps</Button>}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {watchlist.map((gap) => (
                <Card key={gap.Gap_ID} className="flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <StatusBadge status={gap.Status} />
                      <span className="text-xs font-bold text-blue-700 tabular-nums">
                        Score: {gap.Gap_Score}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900">{gap.Service_Title}</h3>
                    <p className="text-xs text-slate-500">
                      {gap.Locality_Name} &bull; {gap.Category_Name}
                    </p>
                    <p className="text-xs text-slate-600 line-clamp-2">{gap.Description}</p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onNavigate(`/gaps?id=${gap.Gap_ID}`)}
                    >
                      View Details
                    </Button>
                    <ShareButtons
                      compact
                      title={gap.Service_Title}
                      text="Upvote this local demand gap"
                      hashRoute={`/gaps?id=${gap.Gap_ID}`}
                      referralCode={user?.Referral_Code}
                    />
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. NOTIFICATIONS */}
      {activeTab === 'notifications' && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Notification Centre</h2>
            {unreadNotifications > 0 && (
              <Button size="sm" variant="outline" onClick={handleMarkAllNotifsRead}>
                Mark All as Read
              </Button>
            )}
          </div>

          {loadingNotifs ? (
            <LoadingSkeleton lines={4} />
          ) : notifications.length === 0 ? (
            <EmptyState
              title="No Notifications"
              description="Updates on your quotes, completed jobs, and watched demand gaps will appear here."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {notifications.map((n) => (
                <div
                  key={n.Notif_ID}
                  className={`py-3 px-2 flex items-start justify-between gap-3 ${
                    !n.Is_Read ? 'bg-blue-50/50 rounded-lg' : ''
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{n.Title}</span>
                      {!n.Is_Read && (
                        <span className="h-2 w-2 rounded-full bg-blue-600 inline-block" />
                      )}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{n.Message}</p>
                    <p className="text-[11px] text-slate-400">{formatDateTime(n.Created_At)}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {n.Link_Route && (
                      <Button size="sm" variant="outline" onClick={() => onNavigate(n.Link_Route)}>
                        Open
                      </Button>
                    )}
                    {!n.Is_Read && (
                      <button
                        type="button"
                        onClick={() => handleMarkNotifRead(n.Notif_ID)}
                        className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* 4. REFERRALS */}
      {activeTab === 'referrals' && (
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
              <Share2 className="h-3.5 w-3.5" />
              Neighbourhood Referral Programme
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              Invite Neighbours &amp; Local Specialists
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              When neighbours register through your link, their demand upvotes help unlock verified
              local providers faster.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <p className="text-xs font-semibold text-slate-500 uppercase">Your Referral Code</p>
              <p className="text-2xl font-extrabold text-blue-700 font-mono tracking-wider">
                {user?.Referral_Code || '—'}
              </p>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <p className="text-xs font-semibold text-slate-500 uppercase">Referred Sign-ups</p>
              <p className="text-2xl font-extrabold text-slate-900 tabular-nums">
                {referralStats?.referredSignups || 0}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Share Your Referral Link
            </p>
            <ShareButtons
              title="Join me on Local Demand Gap Finder"
              text="Report missing local services and connect with verified specialists:"
              hashRoute="/register"
              referralCode={user?.Referral_Code}
            />
          </div>
        </Card>
      )}

      {/* 5. PROFILE */}
      {activeTab === 'profile' && (
        <Card className="max-w-xl p-6 space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900">Account Details</h2>
            <p className="text-xs text-slate-500">Update your contact information and primary locality</p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={user?.Email || ''}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-slate-100 text-slate-500 cursor-not-allowed"
              />
              <span className="text-[11px] text-slate-400">Email cannot be changed directly.</span>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555-0199"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Primary Locality
              </label>
              <select
                value={localityId}
                onChange={(e) => setLocalityId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              >
                <option value="">Select Locality</option>
                {bootstrap?.localities.map((l) => (
                  <option key={l.Locality_ID} value={l.Locality_ID}>
                    {l.Name} ({l.Postal_Code})
                  </option>
                ))}
              </select>
            </div>

            <Button type="submit" variant="primary" isLoading={savingProfile}>
              Save Changes
            </Button>
          </form>
        </Card>
      )}

      {/* CONFIRM COMPLETION & VERIFIED REVIEW MODAL */}
      <Modal
        isOpen={Boolean(confirmModalReq)}
        onClose={() => setConfirmModalReq(null)}
        title="Confirm Job Completion & Rate Provider"
      >
        {confirmModalReq && (
          <form onSubmit={handleConfirmCompletion} className="space-y-4">
            <p className="text-sm text-slate-600">
              Please confirm that <strong>{confirmModalReq.Provider_Name || 'the provider'}</strong> has
              completed <strong>&ldquo;{confirmModalReq.Title}&rdquo;</strong> satisfactorily.
            </p>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Final Verified Amount ({currencySymbol})
              </label>
              <input
                type="text"
                disabled
                value={formatCurrency(confirmModalReq.Final_Amount || confirmModalReq.Quoted_Amount, currencySymbol)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-slate-100 text-slate-700 font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Your Rating (1 to 5 Stars) *
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 text-amber-500 hover:scale-110 transition-transform cursor-pointer"
                  >
                    <Star
                      className={`h-7 w-7 ${star <= rating ? 'fill-current' : 'text-slate-300'}`}
                    />
                  </button>
                ))}
                <span className="text-sm font-bold text-slate-700 ml-2">{rating} / 5</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Verified Review (Optional)
              </label>
              <textarea
                rows={3}
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="Share your experience regarding punctuality, quality, and communication..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setConfirmModalReq(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={isSubmittingCompletion}>
                Confirm &amp; Post Review
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* CANCEL / DISPUTE DIALOG */}
      <Modal
        isOpen={Boolean(exceptionReq)}
        onClose={() => setExceptionReq(null)}
        title={exceptionReq?.action === 'cancel' ? 'Cancel Service Request' : 'Raise Job Dispute'}
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            {exceptionReq?.action === 'cancel'
              ? 'Are you sure you want to cancel this request? The provider will be notified.'
              : 'Disputing this job will flag it for human administrator review and mediation.'}
          </p>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Reason *
            </label>
            <textarea
              rows={3}
              required
              value={exceptionReason}
              onChange={(e) => setExceptionReason(e.target.value)}
              placeholder="State the reason clearly..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setExceptionReq(null)}>
              Dismiss
            </Button>
            <Button
              variant={exceptionReq?.action === 'cancel' ? 'danger' : 'primary'}
              isLoading={isSubmittingException}
              onClick={handleExceptionSubmit}
            >
              Confirm {exceptionReq?.action === 'cancel' ? 'Cancellation' : 'Dispute'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
