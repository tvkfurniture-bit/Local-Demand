import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  CreditCard,
  DollarSign,
  FileCheck,
  FileText,
  Filter,
  Layers,
  ListOrdered,
  MapPin,
  Megaphone,
  Play,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  Wrench,
  XCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import {
  formatCurrency,
  formatDateOnly,
  formatDateTime
} from '../../config/appConfig';
import {
  AdminCatalogueData,
  AdminOverview,
  AdminProviderRecord,
  AdminUserRecord,
  AuditLogEntry,
  AutomationStatus,
  BillingCycle,
  BootstrapData,
  CommissionLedger,
  ExpenseRecord,
  KycStatus,
  ServiceRequest,
  SubscriptionPlan,
  SupportTicket,
  TicketStatus,
  UserRole,
  UserStatus
} from '../../types';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  DataTable,
  EmptyState,
  LoadingSkeleton,
  Modal,
  StatCard,
  StatusBadge,
  TableColumn
} from '../../components/ui/CommonUI';

interface AdminDashboardProps {
  bootstrap: BootstrapData | null;
  onNavigate: (path: string) => void;
  onToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  bootstrap,
  onNavigate,
  onToast
}) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<
    | 'overview'
    | 'kyc'
    | 'finance'
    | 'gaps'
    | 'users'
    | 'catalogue'
    | 'support'
    | 'automations'
    | 'campaigns'
    | 'logs'
    | 'settings'
  >('overview');

  // Overview data
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(true);

  // KYC Providers queue
  const [providers, setProviders] = useState<AdminProviderRecord[]>([]);
  const [loadingProviders, setLoadingProviders] = useState(false);
  const [reviewingPrv, setReviewingPrv] = useState<AdminProviderRecord | null>(null);
  const [reviewDecision, setReviewDecision] = useState<Extract<KycStatus, 'Verified' | 'Rejected' | 'Suspended'>>('Verified');
  const [reviewNotes, setReviewNotes] = useState('');
  const [reviewCallDate, setReviewCallDate] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [aiBrief, setAiBrief] = useState<{ usedAi: boolean; readinessSummary: string; verificationQuestions: string[] } | null>(null);
  const [loadingAiBrief, setLoadingAiBrief] = useState(false);

  // Finance & Ledger
  const [jobs, setJobs] = useState<ServiceRequest[]>([]);
  const [ledger, setLedger] = useState<CommissionLedger[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [loadingFinance, setLoadingFinance] = useState(false);

  // Users
  const [usersList, setUsersList] = useState<AdminUserRecord[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Catalogue
  const [catalogue, setCatalogue] = useState<AdminCatalogueData | null>(null);
  const [loadingCatalogue, setLoadingCatalogue] = useState(false);

  // Support
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [replyingTicket, setReplyingTicket] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyStatus, setReplyStatus] = useState<TicketStatus>('Resolved');
  const [submittingReply, setSubmittingReply] = useState(false);

  // Automations
  const [automationStatus, setAutomationStatus] = useState<AutomationStatus | null>(null);
  const [runningJobKey, setRunningJobKey] = useState<string>('');

  // Audit Logs
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [logFilter, setLogFilter] = useState('All');
  const [loadingLogs, setLoadingLogs] = useState(false);

  // AI Growth Brief
  const [growthBrief, setGrowthBrief] = useState<{ usedAi: boolean; headline: string; recommendations: string[] } | null>(null);
  const [loadingGrowthBrief, setLoadingGrowthBrief] = useState(false);

  // Campaigns
  const [campTargetRole, setCampTargetRole] = useState<'All' | UserRole>('All');
  const [campSubject, setCampSubject] = useState('');
  const [campMessage, setCampMessage] = useState('');
  const [campDryRunResult, setCampDryRunResult] = useState<{ matchedAudience: number; sendableNow?: number } | null>(null);
  const [sendingCamp, setSendingCamp] = useState(false);

  // Settings
  const [settingsMap, setSettingsMap] = useState<Record<string, string>>({});
  const [savingSettings, setSavingSettings] = useState(false);

  // Expense modal
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [expCategory, setExpCategory] = useState('Cloud/Hosting');
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expDate, setExpDate] = useState(new Date().toISOString().substring(0, 10));
  const [submittingExpense, setSubmittingExpense] = useState(false);

  const currencySymbol = bootstrap?.settings.CURRENCY_SYMBOL || '$';

  const loadOverview = useCallback(async () => {
    setLoadingOverview(true);
    try {
      const res = await api.adminGetOverview();
      setOverview(res);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to load executive overview.');
    } finally {
      setLoadingOverview(false);
    }
  }, [onToast]);

  const loadProvidersQueue = useCallback(async () => {
    setLoadingProviders(true);
    try {
      const list = await api.adminListProviders();
      setProviders(list);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to load provider queue.');
    } finally {
      setLoadingProviders(false);
    }
  }, [onToast]);

  const loadFinanceData = useCallback(async () => {
    setLoadingFinance(true);
    try {
      const [jl, exp] = await Promise.all([api.adminListJobsAndLedger(), api.adminListExpenses()]);
      setJobs(jl.jobs);
      setLedger(jl.commissionLedger);
      setExpenses(exp);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to load finance data.');
    } finally {
      setLoadingFinance(false);
    }
  }, [onToast]);

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const list = await api.adminListUsers();
      setUsersList(list);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to load users.');
    } finally {
      setLoadingUsers(false);
    }
  }, [onToast]);

  const loadCatalogue = useCallback(async () => {
    setLoadingCatalogue(true);
    try {
      const cat = await api.adminGetCatalogue();
      setCatalogue(cat);
      setSettingsMap(cat.settings);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to load catalogue.');
    } finally {
      setLoadingCatalogue(false);
    }
  }, [onToast]);

  const loadTickets = useCallback(async () => {
    setLoadingTickets(true);
    try {
      const t = await api.adminListSupportTickets();
      setTickets(t);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to load tickets.');
    } finally {
      setLoadingTickets(false);
    }
  }, [onToast]);

  const loadAutomations = useCallback(async () => {
    try {
      const res = await api.adminGetAutomationStatus();
      setAutomationStatus(res);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to load automations.');
    }
  }, [onToast]);

  const loadAuditLogs = useCallback(async () => {
    setLoadingLogs(true);
    try {
      const logs = await api.adminGetAuditLogs(logFilter);
      setAuditLogs(logs);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to load audit logs.');
    } finally {
      setLoadingLogs(false);
    }
  }, [logFilter, onToast]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    if (activeTab === 'kyc') loadProvidersQueue();
    if (activeTab === 'finance') loadFinanceData();
    if (activeTab === 'users') loadUsers();
    if (activeTab === 'catalogue' || activeTab === 'settings') loadCatalogue();
    if (activeTab === 'support') loadTickets();
    if (activeTab === 'automations') loadAutomations();
    if (activeTab === 'logs') loadAuditLogs();
  }, [
    activeTab,
    loadProvidersQueue,
    loadFinanceData,
    loadUsers,
    loadCatalogue,
    loadTickets,
    loadAutomations,
    loadAuditLogs
  ]);

  // Actions
  const handleOpenReview = async (prv: AdminProviderRecord) => {
    setReviewingPrv(prv);
    setReviewDecision('Verified');
    setReviewNotes('');
    setReviewCallDate('');
    setAiBrief(null);
    setLoadingAiBrief(true);
    try {
      const brief = await api.adminGetProviderBrief(prv.Provider_ID);
      setAiBrief(brief);
    } catch {
      // Non-fatal
    } finally {
      setLoadingAiBrief(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingPrv) return;
    setSubmittingReview(true);
    try {
      await api.adminReviewProvider({
        providerId: reviewingPrv.Provider_ID,
        decision: reviewDecision,
        notes: reviewNotes.trim() || undefined,
        scheduleCallIso: reviewCallDate ? new Date(reviewCallDate).toISOString() : undefined
      });
      onToast('success', `Provider verification updated to ${reviewDecision}.`);
      setReviewingPrv(null);
      await loadProvidersQueue();
      await loadOverview();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Review submission failed.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleReviewSubscription = async (subId: string, approve: boolean) => {
    try {
      await api.adminReviewSubscription({ subId, approve });
      onToast('success', approve ? 'Subscription activated.' : 'Subscription rejected.');
      await loadProvidersQueue();
      await loadOverview();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Subscription update failed.');
    }
  };

  const handleReviewCommission = async (
    ledgerId: string,
    decision: Extract<CommissionLedger['Status'], 'Paid' | 'Unpaid' | 'Waived'>
  ) => {
    try {
      await api.adminReviewCommission({ ledgerId, decision });
      onToast('success', `Commission invoice marked as ${decision}.`);
      await loadFinanceData();
      await loadOverview();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Commission review failed.');
    }
  };

  const handleToggleUserStatus = async (userId: string, currentStatus: UserStatus) => {
    const nextStatus: UserStatus = currentStatus === 'Active' ? 'Suspended' : 'Active';
    try {
      await api.adminUpdateUserStatus({ userId, status: nextStatus });
      onToast('success', `User status updated to ${nextStatus}.`);
      await loadUsers();
      await loadOverview();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to update user status.');
    }
  };

  const handleRunAiCluster = async () => {
    try {
      const res = await api.adminRunAiCluster();
      onToast(
        'success',
        `Demand Gaps clustered! Updated ${res.updatedCount} gap(s). ${res.usedAi ? '(Via Gemini AI)' : '(Deterministic)'}`
      );
      await loadOverview();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Clustering failed.');
    }
  };

  const handleGenerateGrowthBrief = async () => {
    setLoadingGrowthBrief(true);
    try {
      const res = await api.adminGetGrowthBrief();
      setGrowthBrief(res);
      onToast('success', 'Marketplace growth brief generated.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to generate growth brief.');
    } finally {
      setLoadingGrowthBrief(false);
    }
  };

  const handleRunAutomation = async (jobKey: 'daily' | 'followups' | 'backup' | 'ai_cluster') => {
    setRunningJobKey(jobKey);
    try {
      await api.adminRunAutomation(jobKey);
      onToast('success', `Automation job "${jobKey}" completed successfully.`);
      await loadAutomations();
      await loadOverview();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Automation job failed.');
    } finally {
      setRunningJobKey('');
    }
  };

  const handleReplyTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyingTicket || !replyText.trim()) return;
    setSubmittingReply(true);
    try {
      await api.adminReplySupportTicket({
        ticketId: replyingTicket.Ticket_ID,
        status: replyStatus,
        adminReply: replyText.trim()
      });
      onToast('success', `Support ticket ${replyingTicket.Ticket_ID} updated.`);
      setReplyingTicket(null);
      setReplyText('');
      await loadTickets();
      await loadOverview();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to reply to ticket.');
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleAddExpenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(expAmount);
    if (!num || num <= 0 || !expDesc.trim()) {
      onToast('error', 'Valid amount and description are required.');
      return;
    }
    setSubmittingExpense(true);
    try {
      await api.adminAddExpense({
        category: expCategory,
        description: expDesc.trim(),
        amount: num,
        date: expDate
      });
      onToast('success', 'Operational expense logged.');
      setIsAddExpenseOpen(false);
      setExpDesc('');
      setExpAmount('');
      await loadFinanceData();
      await loadOverview();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to add expense.');
    } finally {
      setSubmittingExpense(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const updated = await api.adminUpdateSettings(settingsMap);
      setSettingsMap(updated);
      onToast('success', 'Platform settings updated successfully.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to update settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCampaignPreview = async (dryRun: boolean) => {
    if (!campSubject.trim() || !campMessage.trim()) {
      onToast('error', 'Subject and message are required.');
      return;
    }
    setSendingCamp(true);
    try {
      const res = await api.adminSendCampaign({
        targetRole: campTargetRole,
        subject: campSubject.trim(),
        message: campMessage.trim(),
        dryRun
      });
      if (dryRun) {
        setCampDryRunResult({
          matchedAudience: res.matchedAudience,
          sendableNow: res.sendableNow
        });
        onToast(
          'info',
          `Campaign Preview: ${res.matchedAudience} users match. ${res.sendableNow} can be sent today within Gmail safety reserves.`
        );
      } else {
        onToast(
          'success',
          `Campaign dispatched! Sent to ${res.sentCount} recipients (${res.skippedCount} queued/skipped due to daily cap).`
        );
        setCampSubject('');
        setCampMessage('');
        setCampDryRunResult(null);
      }
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Campaign dispatch failed.');
    } finally {
      setSendingCamp(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Admin Command Centre
            </h1>
            <Badge tone="blue">Authoritative Google Sheets &amp; Apps Script Backend</Badge>
          </div>
          <p className="text-sm text-slate-600">
            Compliance oversight, verified KYC queue, deterministic finance, and automation controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleRunAiCluster}>
            <Sparkles className="h-4 w-4" />
            AI Cluster Gaps
          </Button>
          <Button variant="secondary" size="sm" onClick={handleGenerateGrowthBrief}>
            <TrendingUp className="h-4 w-4" />
            Growth Brief
          </Button>
        </div>
      </div>

      {/* TOP EXECUTIVE METRICS */}
      {overview && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Gross Verified Revenue"
            value={formatCurrency(overview.financials.grossVerifiedRevenue, currencySymbol)}
            subtitle={`Net Margin: ${formatCurrency(overview.financials.netOperatingMargin, currencySymbol)}`}
            icon={<DollarSign className="h-5 w-5" />}
          />
          <StatCard
            label="Pending KYC Queue"
            value={overview.providers.pendingKyc}
            subtitle={`${overview.providers.verified} verified specialists`}
            icon={<ShieldCheck className="h-5 w-5" />}
          />
          <StatCard
            label="Unmet Demand Gaps"
            value={overview.marketplace.unmetGaps}
            subtitle={`${overview.marketplace.totalGaps} total tracked`}
            icon={<Compass className="h-5 w-5" />}
          />
          <StatCard
            label="Active Subscriptions"
            value={overview.providers.activeSubscriptions}
            subtitle={`${overview.providers.pendingSubApprovals} awaiting approval`}
            icon={<CreditCard className="h-5 w-5" />}
          />
        </div>
      )}

      {/* AI GROWTH BRIEF DISPLAY */}
      {growthBrief && (
        <Card className="p-5 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-blue-900 font-bold text-sm">
              <Sparkles className="h-4 w-4 text-blue-600" />
              <span>
                Marketplace Growth Strategy Brief {growthBrief.usedAi ? '(Google Gemini)' : '(Deterministic)'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setGrowthBrief(null)}
              className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
          <p className="text-sm font-semibold text-slate-800">{growthBrief.headline}</p>
          <ul className="space-y-1.5 text-xs text-slate-700">
            {growthBrief.recommendations.map((rec, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 shrink-0 mt-0.5" />
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* ADMIN NAVIGATION TABS */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-6 overflow-x-auto" aria-label="Admin Tabs">
          {[
            { id: 'overview', label: 'Executive KPIs & Experiments' },
            { id: 'kyc', label: `KYC & Providers (${overview?.providers.pendingKyc || 0})` },
            { id: 'finance', label: 'Revenue, Ledger & Expenses' },
            { id: 'users', label: `Users (${overview?.users.total || 0})` },
            { id: 'catalogue', label: 'Service Catalogue' },
            { id: 'support', label: `Support (${overview?.marketplace.openSupportTickets || 0})` },
            { id: 'automations', label: 'Automations & Quotas' },
            { id: 'campaigns', label: 'Targeted Campaigns' },
            { id: 'logs', label: 'Audit Logs' },
            { id: 'settings', label: 'Platform Settings' }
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

      {/* 1. OVERVIEW & 60-90 DAY EXPERIMENTS */}
      {activeTab === 'overview' && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                User Breakdown
              </h3>
              <div className="space-y-2 text-sm tabular-nums">
                <div className="flex justify-between">
                  <span>Customers:</span>
                  <strong className="text-slate-900">{overview.users.customers}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Providers:</span>
                  <strong className="text-slate-900">{overview.users.providers}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Administrators:</span>
                  <strong className="text-slate-900">{overview.users.admins}</strong>
                </div>
              </div>
            </Card>

            <Card className="space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                Marketplace Velocity
              </h3>
              <div className="space-y-2 text-sm tabular-nums">
                <div className="flex justify-between">
                  <span>Completed Jobs:</span>
                  <strong className="text-slate-900">{overview.marketplace.completedJobs}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Gross Completed GMV:</span>
                  <strong className="text-emerald-700">
                    {formatCurrency(overview.marketplace.completedGMV || overview.marketplace.completedGmv, currencySymbol)}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>Job Disputes:</span>
                  <strong className="text-rose-600">{overview.marketplace.disputedJobs}</strong>
                </div>
              </div>
            </Card>

            <Card className="space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                Net Operating Margin
              </h3>
              <div className="space-y-2 text-sm tabular-nums">
                <div className="flex justify-between">
                  <span>Gross Billed:</span>
                  <strong>{formatCurrency(overview.financials.grossVerifiedRevenue, currencySymbol)}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Operational Expenses:</span>
                  <strong className="text-rose-600">
                    - {formatCurrency(overview.financials.totalExpenses, currencySymbol)}
                  </strong>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-200">
                  <span className="font-bold">Net Margin:</span>
                  <strong className="text-emerald-700 font-extrabold text-base">
                    {formatCurrency(overview.financials.netOperatingMargin, currencySymbol)}
                  </strong>
                </div>
              </div>
            </Card>
          </div>

          {/* 60-90 Day Growth Experiments */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              <h2>60&ndash;90 Day Growth Experiment Tracker</h2>
            </div>
            <p className="text-xs text-slate-500">
              Deterministic metrics measuring viral demand-gap loops, waitlist conversions, and referral attribution.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <p className="text-xs text-slate-500 font-semibold uppercase">Qualified Gaps</p>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">
                  {overview.growthExperiments.qualifiedGapsCount}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">&ge; 2 searches/upvotes</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <p className="text-xs text-slate-500 font-semibold uppercase">Supply Fill Rate</p>
                <p className="text-2xl font-bold text-blue-700 tabular-nums">
                  {overview.growthExperiments.gapSupplyFillRatePct}%
                </p>
                <p className="text-[11px] text-slate-400 mt-1">% of gaps that gained verified supply</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <p className="text-xs text-slate-500 font-semibold uppercase">Waitlist to Jobs</p>
                <p className="text-2xl font-bold text-emerald-700 tabular-nums">
                  {overview.growthExperiments.waitlistToRequestCount}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">Requests originating from gaps</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <p className="text-xs text-slate-500 font-semibold uppercase">Viral Referral Share</p>
                <p className="text-2xl font-bold text-amber-700 tabular-nums">
                  {overview.growthExperiments.referralSharePct}%
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  {overview.growthExperiments.referredUsersCount} referred users
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* 2. KYC & PROVIDERS AUDIT QUEUE */}
      {activeTab === 'kyc' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Provider Verification &amp; Subscription Queue ({providers.length})
            </h2>
            <Button size="sm" variant="outline" onClick={loadProvidersQueue}>
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </Button>
          </div>

          {loadingProviders ? (
            <LoadingSkeleton lines={6} />
          ) : (
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
              {providers.map((p) => {
                const pendingSub = p.Subscriptions.find(
                  (s) => s.Status === 'Pending_Approval'
                );
                return (
                  <div key={p.Provider_ID} className="p-4 sm:p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 hover:bg-slate-50/60">
                    <div className="space-y-1 max-w-xl">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-base">{p.Business_Name}</span>
                        <StatusBadge status={p.KYC_Status} />
                        {pendingSub && <Badge tone="amber">Pending Sub Payment</Badge>}
                      </div>
                      <p className="text-xs text-slate-500">
                        Contact: {p.User?.Full_Name} &bull; {p.User?.Email} &bull; {p.User?.Phone || 'No phone'}
                      </p>
                      <p className="text-xs text-slate-600 line-clamp-2">{p.Bio}</p>
                      <div className="flex flex-wrap gap-1 text-[11px] text-slate-500 pt-1">
                        <span>Drive Vault: {p.KYC_Files.length} file(s)</span>
                        {p.KYC_Notes && <span className="text-amber-800">&bull; Notes: {p.KYC_Notes}</span>}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {pendingSub && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleReviewSubscription(pendingSub.Sub_ID, true)}
                        >
                          Approve Sub ({formatCurrency(pendingSub.Amount, currencySymbol)})
                        </Button>
                      )}
                      <Button size="sm" variant="primary" onClick={() => handleOpenReview(p)}>
                        Audit KYC &amp; Decision
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 3. FINANCE, LEDGER & EXPENSES */}
      {activeTab === 'finance' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Deterministic Financial Reconciliation
              </h2>
              <p className="text-xs text-slate-500">
                Completed-job commission invoices and operational expense tracking for net margin calculation.
              </p>
            </div>
            <Button variant="primary" size="sm" onClick={() => setIsAddExpenseOpen(true)}>
              <Plus className="h-4 w-4" />
              Record Operational Expense
            </Button>
          </div>

          {/* COMMISSION LEDGER SUB-SECTION */}
          <Card className="space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              Completed-Job Commission Ledger ({ledger.length})
            </h3>
            {ledger.length === 0 ? (
              <p className="text-xs text-slate-500">No commission records yet.</p>
            ) : (
              <div className="table-scroll-container overflow-x-auto border border-slate-200 rounded-xl">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                    <tr>
                      <th className="px-4 py-3 text-left">Invoice / Provider</th>
                      <th className="px-4 py-3 text-left">Job / Rate</th>
                      <th className="px-4 py-3 text-left">Commission Due</th>
                      <th className="px-4 py-3 text-left">Status</th>
                      <th className="px-4 py-3 text-left">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {ledger.map((l) => (
                      <tr key={l.Ledger_ID} className="hover:bg-slate-50/80">
                        <td className="px-4 py-3">
                          <p className="font-mono font-bold text-slate-900">{l.Ledger_ID}</p>
                          <p className="text-xs text-slate-500">{l.Provider_Name || l.Provider_ID}</p>
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          <p className="font-semibold text-slate-900">
                            {formatCurrency(l.Job_Amount, currencySymbol)}
                          </p>
                          <p className="text-xs text-slate-500">{l.Commission_Pct}% rate</p>
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          <p className="font-bold text-blue-700">
                            {formatCurrency(l.Commission_Due, currencySymbol)}
                          </p>
                          {l.Payment_Ref && (
                            <p className="text-[11px] text-slate-500 font-mono">Ref: {l.Payment_Ref}</p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={l.Status} />
                        </td>
                        <td className="px-4 py-3">
                          {l.Status === 'Pending_Approval' || l.Status === 'Unpaid' ? (
                            <div className="flex items-center gap-1.5">
                              <Button
                                size="sm"
                                variant="primary"
                                onClick={() => handleReviewCommission(l.Ledger_ID, 'Paid')}
                              >
                                Approve Paid
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleReviewCommission(l.Ledger_ID, 'Waived')}
                              >
                                Waive
                              </Button>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">Settled</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {/* EXPENSES SUB-SECTION */}
          <Card className="space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              Operational Expenses ({expenses.length})
            </h3>
            {expenses.length === 0 ? (
              <p className="text-xs text-slate-500">No expenses recorded yet.</p>
            ) : (
              <div className="table-scroll-container overflow-x-auto border border-slate-200 rounded-xl">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                    <tr>
                      <th className="px-4 py-3 text-left">Expense ID / Category</th>
                      <th className="px-4 py-3 text-left">Description</th>
                      <th className="px-4 py-3 text-left">Amount</th>
                      <th className="px-4 py-3 text-left">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {expenses.map((e) => (
                      <tr key={e.Expense_ID} className="hover:bg-slate-50/80">
                        <td className="px-4 py-3">
                          <p className="font-mono text-xs font-bold text-slate-900">{e.Expense_ID}</p>
                          <Badge tone="neutral">{e.Category}</Badge>
                        </td>
                        <td className="px-4 py-3 text-slate-700">{e.Description}</td>
                        <td className="px-4 py-3 font-bold text-rose-600 tabular-nums">
                          {formatCurrency(e.Amount, currencySymbol)}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500">{e.Date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* 4. USERS TAB */}
      {activeTab === 'users' && (
        <Card className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Platform Users ({usersList.length})</h2>
          {loadingUsers ? (
            <LoadingSkeleton lines={6} />
          ) : (
            <div className="table-scroll-container overflow-x-auto border border-slate-200 rounded-xl">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                  <tr>
                    <th className="px-4 py-3 text-left">User</th>
                    <th className="px-4 py-3 text-left">Role</th>
                    <th className="px-4 py-3 text-left">Referral Code / Referrals</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {usersList.map((u) => (
                    <tr key={u.User_ID} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-900">{u.Full_Name}</p>
                        <p className="text-xs text-slate-500">{u.Email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={u.Role === 'Admin' ? 'rose' : u.Role === 'Provider' ? 'emerald' : 'blue'}>
                          {u.Role}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        <p className="font-mono text-xs font-semibold text-slate-800">{u.Referral_Code}</p>
                        <p className="text-xs text-slate-500">{u.Referral_Count} referred</p>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={u.Status} />
                      </td>
                      <td className="px-4 py-3">
                        {u.User_ID !== user?.User_ID ? (
                          <Button
                            size="sm"
                            variant={u.Status === 'Active' ? 'outline' : 'primary'}
                            className={u.Status === 'Active' ? 'text-rose-600 hover:bg-rose-50' : ''}
                            onClick={() => handleToggleUserStatus(u.User_ID, u.Status)}
                          >
                            {u.Status === 'Active' ? 'Suspend' : 'Reactivate'}
                          </Button>
                        ) : (
                          <span className="text-xs text-slate-400">Current Admin</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* 5. SERVICE CATALOGUE TAB */}
      {activeTab === 'catalogue' && catalogue && (
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              Service Categories ({catalogue.categories.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {catalogue.categories.map((c) => (
                <div key={c.Category_ID} className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <p className="font-bold text-slate-900 text-sm">{c.Name}</p>
                  <p className="text-xs text-slate-500 mt-1">{c.Description}</p>
                  <p className="text-xs text-blue-700 font-semibold mt-2">
                    Default Commission: {c.Default_Commission_Pct}%
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              Covered Localities ({catalogue.localities.length})
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {catalogue.localities.map((l) => (
                <div key={l.Locality_ID} className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <p className="font-bold text-slate-900 text-sm">{l.Name}</p>
                  <p className="text-xs text-slate-500">{l.Postal_Code} &bull; {l.City}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* 6. SUPPORT TICKETS TAB */}
      {activeTab === 'support' && (
        <Card className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Customer &amp; Provider Support Helpdesk</h2>
          {loadingTickets ? (
            <LoadingSkeleton lines={5} />
          ) : tickets.length === 0 ? (
            <EmptyState title="No Support Tickets" description="Customer support requests will appear here." />
          ) : (
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white">
              {tickets.map((t) => (
                <div key={t.Ticket_ID} className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{t.Subject}</span>
                      <StatusBadge status={t.Status} />
                      <Badge tone="blue">{t.Category}</Badge>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2">{t.Message}</p>
                    <p className="text-[11px] text-slate-400">
                      From: {t.Email} &bull; {formatDateTime(t.Created_At)}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setReplyingTicket(t);
                      setReplyText(t.Admin_Reply || '');
                      setReplyStatus(t.Status);
                    }}
                  >
                    Reply / Resolve
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* 7. AUTOMATIONS & QUOTAS TAB */}
      {activeTab === 'automations' && automationStatus && (
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              Free Google Environment Quotas &amp; Automation Triggers
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <p className="text-xs font-semibold text-slate-500 uppercase">MailApp Quota</p>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">
                  {automationStatus.emailQuota.remainingDailyQuota} / day
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Safety Reserve: {automationStatus.emailQuota.safetyReserve} reserved for urgent alerts
                </p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <p className="text-xs font-semibold text-slate-500 uppercase">Gemini AI Status</p>
                <p className="text-2xl font-bold text-emerald-700">
                  {automationStatus.geminiConfigured ? 'Active (Free Tier)' : 'Fallback Mode'}
                </p>
                <p className="text-xs text-slate-500 mt-1">Server-side UrlFetchApp calls</p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <p className="text-xs font-semibold text-slate-500 uppercase">Installed Triggers</p>
                <p className="text-2xl font-bold text-blue-700 tabular-nums">
                  {automationStatus.triggers.length} Active
                </p>
                <p className="text-xs text-slate-500 mt-1">Time-driven scheduled jobs</p>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                isLoading={runningJobKey === 'daily'}
                onClick={() => handleRunAutomation('daily')}
              >
                Run Daily Maintenance (Scores &amp; Renewals)
              </Button>
              <Button
                variant="outline"
                size="sm"
                isLoading={runningJobKey === 'followups'}
                onClick={() => handleRunAutomation('followups')}
              >
                Run 6-Hour Follow-ups
              </Button>
              <Button
                variant="outline"
                size="sm"
                isLoading={runningJobKey === 'backup'}
                onClick={() => handleRunAutomation('backup')}
              >
                Trigger Drive Backup Now
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* 8. TARGETED CAMPAIGNS TAB */}
      {activeTab === 'campaigns' && (
        <Card className="max-w-2xl p-6 space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900">Quota-Safe Targeted Campaigns</h2>
            <p className="text-xs text-slate-500">
              Send announcements to customers or providers; respects Gmail safety reserves automatically.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Target Role
              </label>
              <select
                value={campTargetRole}
                onChange={(e) => setCampTargetRole(e.target.value as typeof campTargetRole)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              >
                <option value="All">All Active Users</option>
                <option value="Customer">Customers (Service Seekers)</option>
                <option value="Provider">Service Providers</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Email Subject *
              </label>
              <input
                type="text"
                required
                value={campSubject}
                onChange={(e) => setCampSubject(e.target.value)}
                placeholder="e.g., High-Demand Service Gap Alert in Metro City"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Message Body *
              </label>
              <textarea
                rows={5}
                required
                value={campMessage}
                onChange={(e) => setCampMessage(e.target.value)}
                placeholder="Write your announcement or newsletter update..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                isLoading={sendingCamp}
                onClick={() => handleCampaignPreview(true)}
              >
                Preview Audience
              </Button>
              <Button
                variant="primary"
                isLoading={sendingCamp}
                onClick={() => handleCampaignPreview(false)}
              >
                Dispatch Campaign
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* 9. AUDIT LOGS TAB */}
      {activeTab === 'logs' && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Immutable Audit &amp; Error Logs</h2>
            <select
              value={logFilter}
              onChange={(e) => setLogFilter(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
            >
              <option value="All">All Severities</option>
              <option value="Audit">Audit Only</option>
              <option value="Automation">Automation Only</option>
              <option value="Error">Errors Only</option>
            </select>
          </div>

          {loadingLogs ? (
            <LoadingSkeleton lines={6} />
          ) : (
            <div className="table-scroll-container overflow-x-auto border border-slate-200 rounded-xl">
              <table className="min-w-full divide-y divide-slate-200 text-xs">
                <thead className="bg-slate-50 font-semibold uppercase text-slate-600">
                  <tr>
                    <th className="px-3 py-2.5 text-left">Timestamp</th>
                    <th className="px-3 py-2.5 text-left">Action</th>
                    <th className="px-3 py-2.5 text-left">Actor</th>
                    <th className="px-3 py-2.5 text-left">Severity</th>
                    <th className="px-3 py-2.5 text-left">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white font-mono">
                  {auditLogs.map((log) => (
                    <tr key={log.Log_ID} className="hover:bg-slate-50/70">
                      <td className="px-3 py-2 text-slate-500 whitespace-nowrap">
                        {formatDateTime(log.Created_At)}
                      </td>
                      <td className="px-3 py-2 font-bold text-slate-900">{log.Action}</td>
                      <td className="px-3 py-2 text-slate-600">{log.Actor_ID} ({log.Actor_Role})</td>
                      <td className="px-3 py-2">
                        <Badge tone={log.Severity === 'Error' ? 'rose' : log.Severity === 'Automation' ? 'blue' : 'neutral'}>
                          {log.Severity}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 text-slate-500 max-w-xs truncate" title={log.Details_JSON}>
                        {log.Details_JSON}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* 10. SETTINGS TAB */}
      {activeTab === 'settings' && (
        <Card className="max-w-2xl p-6 space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900">Platform Settings</h2>
            <p className="text-xs text-slate-500">
              Live configuration stored in Google Sheets Settings tab.
            </p>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-4">
            {[
              { key: 'PLATFORM_NAME', label: 'Brand / Platform Name' },
              { key: 'CURRENCY_CODE', label: 'Currency Code (e.g., USD, INR, EUR)' },
              { key: 'CURRENCY_SYMBOL', label: 'Currency Symbol (e.g., $, ₹, €)' },
              { key: 'DEFAULT_COMMISSION_PCT', label: 'Default Commission %' },
              { key: 'SUPPORT_EMAIL', label: 'Support Email Address' },
              { key: 'PAYMENT_INSTRUCTIONS', label: 'Provider Payment Instructions' },
              { key: 'SOCIAL_LINKEDIN', label: 'LinkedIn Page URL' },
              { key: 'SOCIAL_X', label: 'X / Twitter Profile URL' },
              { key: 'SOCIAL_FACEBOOK', label: 'Facebook Page URL' },
              { key: 'SOCIAL_INSTAGRAM', label: 'Instagram Profile URL' }
            ].map(({ key, label }) => (
              <div key={key}>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                  {label}
                </label>
                <input
                  type="text"
                  value={settingsMap[key] || ''}
                  onChange={(e) => setSettingsMap({ ...settingsMap, [key]: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
                />
              </div>
            ))}

            <Button type="submit" variant="primary" isLoading={savingSettings}>
              Save Global Settings
            </Button>
          </form>
        </Card>
      )}

      {/* AUDIT KYC DECISION MODAL */}
      <Modal
        isOpen={Boolean(reviewingPrv)}
        onClose={() => setReviewingPrv(null)}
        title={`Audit KYC Credentials: ${reviewingPrv?.Business_Name || ''}`}
        maxWidthClass="max-w-2xl"
      >
        {reviewingPrv && (
          <form onSubmit={handleSubmitReview} className="space-y-4">
            {/* AI Brief */}
            {loadingAiBrief ? (
              <LoadingSkeleton lines={3} />
            ) : aiBrief ? (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl space-y-2 text-xs text-slate-700">
                <p className="font-bold text-blue-900">
                  {aiBrief.usedAi ? 'Gemini AI Application Summary' : 'Deterministic Checklist'}
                </p>
                <p>{aiBrief.readinessSummary}</p>
                <p className="font-semibold text-slate-800">Suggested Verification Questions:</p>
                <ul className="list-disc pl-4 space-y-0.5">
                  {aiBrief.verificationQuestions.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
              <p>
                <strong>Provider ID:</strong> {reviewingPrv.Provider_ID}
              </p>
              <p>
                <strong>User Email:</strong> {reviewingPrv.User?.Email}
              </p>
              <p>
                <strong>Vault Files:</strong> {reviewingPrv.KYC_Files.length} file(s) in Drive
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Verification Decision *
              </label>
              <select
                value={reviewDecision}
                onChange={(e) => setReviewDecision(e.target.value as typeof reviewDecision)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none font-bold"
              >
                <option value="Verified">Verified (Approve &amp; Activate Badge)</option>
                <option value="Rejected">Rejected (Request Further Documentation)</option>
                <option value="Suspended">Suspended (Revoke Badge)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Optional Google Calendar Verification Call Date
              </label>
              <input
                type="datetime-local"
                value={reviewCallDate}
                onChange={(e) => setReviewCallDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Review Notes &amp; Feedback for Provider
              </label>
              <textarea
                rows={3}
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="Enter feedback or mandatory reason if rejecting/suspending..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setReviewingPrv(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={submittingReview}>
                Save Decision
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* REPLY SUPPORT TICKET MODAL */}
      <Modal
        isOpen={Boolean(replyingTicket)}
        onClose={() => setReplyingTicket(null)}
        title={`Reply to Ticket: ${replyingTicket?.Ticket_ID || ''}`}
      >
        {replyingTicket && (
          <form onSubmit={handleReplyTicket} className="space-y-4">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
              <p>
                <strong>From:</strong> {replyingTicket.Email}
              </p>
              <p>
                <strong>Subject:</strong> {replyingTicket.Subject}
              </p>
              <p className="text-slate-600">
                <strong>Message:</strong> {replyingTicket.Message}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Status
              </label>
              <select
                value={replyStatus}
                onChange={(e) => setReplyStatus(e.target.value as TicketStatus)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none font-bold"
              >
                <option value="In_Review">In Review</option>
                <option value="Resolved">Resolved</option>
                <option value="Open">Re-open</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Admin Response (Sent to customer via Gmail) *
              </label>
              <textarea
                rows={4}
                required
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write resolution notes..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setReplyingTicket(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={submittingReply}>
                Send Reply &amp; Update
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* RECORD OPERATIONAL EXPENSE MODAL */}
      <Modal
        isOpen={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
        title="Record Operational Platform Expense"
      >
        <form onSubmit={handleAddExpenseSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Expense Category *
            </label>
            <select
              value={expCategory}
              onChange={(e) => setExpCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
            >
              <option value="Cloud/Hosting">Cloud / GitHub / Hosting</option>
              <option value="Marketing/Acquisition">Marketing &amp; Local Flyers</option>
              <option value="Legal/Admin">Legal &amp; Business Registration</option>
              <option value="Software">Software &amp; Tools</option>
              <option value="Other">Other Operational</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Amount ({currencySymbol}) *
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              value={expAmount}
              onChange={(e) => setExpAmount(e.target.value)}
              placeholder="50.00"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Description *
            </label>
            <input
              type="text"
              required
              value={expDesc}
              onChange={(e) => setExpDesc(e.target.value)}
              placeholder="e.g., Domain renewal and local community flyer printing"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Date *
            </label>
            <input
              type="date"
              required
              value={expDate}
              onChange={(e) => setExpDate(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setIsAddExpenseOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={submittingExpense}>
              Record Expense
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
