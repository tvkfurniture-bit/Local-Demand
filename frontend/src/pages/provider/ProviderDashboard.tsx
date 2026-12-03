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
  ListOrdered,
  MapPin,
  Play,
  Plus,
  Send,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Upload,
  UserCheck,
  Wrench
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import {
  formatCurrency,
  formatDateOnly,
  formatDateTime,
  readFileAsBase64
} from '../../config/appConfig';
import {
  Base64FilePayload,
  BootstrapData,
  CommissionLedger,
  DemandGap,
  ProviderDashboardData,
  ServiceRequest,
  SubscriptionPlan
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

interface ProviderDashboardProps {
  bootstrap: BootstrapData | null;
  onNavigate: (path: string) => void;
  onToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const ProviderDashboard: React.FC<ProviderDashboardProps> = ({
  bootstrap,
  onNavigate,
  onToast
}) => {
  const { user } = useAuth();
  const [data, setData] = useState<ProviderDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<
    'jobs' | 'radar' | 'subscription' | 'ledger' | 'kyc' | 'profile'
  >('jobs');

  // Quote modal
  const [quotingReq, setQuotingReq] = useState<ServiceRequest | null>(null);
  const [quotedAmount, setQuotedAmount] = useState<string>('');
  const [quoteScheduledDate, setQuoteScheduledDate] = useState<string>('');
  const [submittingQuote, setSubmittingQuote] = useState(false);

  // Mark Completed modal
  const [completingReq, setCompletingReq] = useState<ServiceRequest | null>(null);
  const [finalAmount, setFinalAmount] = useState<string>('');
  const [submittingComplete, setSubmittingComplete] = useState(false);

  // KYC Upload modal
  const [isKycModalOpen, setIsKycModalOpen] = useState(false);
  const [kycFile, setKycFile] = useState<File | null>(null);
  const [uploadingKyc, setUploadingKyc] = useState(false);

  // Subscription payment modal
  const [isSubPayModalOpen, setIsSubPayModalOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [subPayRef, setSubPayRef] = useState<string>('');
  const [subProofFile, setSubProofFile] = useState<File | null>(null);
  const [submittingSubPay, setSubmittingSubPay] = useState(false);

  // Commission payment modal
  const [payingLedger, setPayingLedger] = useState<CommissionLedger | null>(null);
  const [commPayRef, setCommPayRef] = useState<string>('');
  const [commProofFile, setCommProofFile] = useState<File | null>(null);
  const [submittingCommPay, setSubmittingCommPay] = useState(false);

  // Profile editing
  const [bizName, setBizName] = useState('');
  const [bizBio, setBizBio] = useState('');
  const [bizCatIds, setBizCatIds] = useState<string[]>([]);
  const [bizLocIds, setBizLocIds] = useState<string[]>([]);
  const [savingProfile, setSavingProfile] = useState(false);

  const currencySymbol = bootstrap?.settings.CURRENCY_SYMBOL || '$';

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getMyProviderDashboard();
      setData(res);
      setBizName(res.profile.provider.Business_Name);
      setBizBio(res.profile.provider.Bio);
      setBizCatIds(res.profile.provider.Category_IDs || []);
      setBizLocIds(res.profile.provider.Locality_IDs || []);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to load provider dashboard.');
    } finally {
      setLoading(false);
    }
  }, [onToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Actions
  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quotingReq) return;
    const num = Number(quotedAmount);
    if (!num || num <= 0) {
      onToast('error', 'Please enter a valid quote amount.');
      return;
    }
    setSubmittingQuote(true);
    try {
      await api.submitQuote({
        requestId: quotingReq.Request_ID,
        quotedAmount: num,
        scheduledDate: quoteScheduledDate || undefined
      });
      onToast('success', 'Quote submitted to customer successfully!');
      setQuotingReq(null);
      setQuotedAmount('');
      setQuoteScheduledDate('');
      await loadDashboard();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to submit quote.');
    } finally {
      setSubmittingQuote(false);
    }
  };

  const handleStartJob = async (requestId: string) => {
    try {
      await api.startJob(requestId);
      onToast('success', 'Job marked In Progress.');
      await loadDashboard();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Could not update job.');
    }
  };

  const handleCompleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!completingReq) return;
    const num = Number(finalAmount);
    if (!num || num <= 0) {
      onToast('error', 'Please enter a valid final completed amount.');
      return;
    }
    setSubmittingComplete(true);
    try {
      await api.providerCompleteJob({
        requestId: completingReq.Request_ID,
        finalAmount: num
      });
      onToast(
        'success',
        'Job marked completed! The customer has been asked to confirm and leave a review.'
      );
      setCompletingReq(null);
      setFinalAmount('');
      await loadDashboard();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Could not mark job completed.');
    } finally {
      setSubmittingComplete(false);
    }
  };

  const handleKycUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kycFile) {
      onToast('error', 'Please select a file to upload.');
      return;
    }
    setUploadingKyc(true);
    try {
      const b64 = await readFileAsBase64(kycFile);
      await api.uploadKycDocument(b64);
      onToast(
        'success',
        'Document saved to private Google Drive. Admin verification queue notified!'
      );
      setIsKycModalOpen(false);
      setKycFile(null);
      await loadDashboard();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingKyc(false);
    }
  };

  const handleSubPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlanId || !subPayRef.trim()) {
      onToast('error', 'Plan selection and payment reference are required.');
      return;
    }
    setSubmittingSubPay(true);
    try {
      let proofPayload: Base64FilePayload | undefined;
      if (subProofFile) {
        proofPayload = await readFileAsBase64(subProofFile);
      }
      await api.submitSubscriptionPayment({
        planId: selectedPlanId,
        paymentRef: subPayRef.trim(),
        proofFile: proofPayload
      });
      onToast('success', 'Subscription payment submitted! Awaiting rapid Admin verification.');
      setIsSubPayModalOpen(false);
      setSubPayRef('');
      setSubProofFile(null);
      await loadDashboard();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to submit payment.');
    } finally {
      setSubmittingSubPay(false);
    }
  };

  const handleCommPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingLedger || !commPayRef.trim()) {
      onToast('error', 'Payment transaction reference is required.');
      return;
    }
    setSubmittingCommPay(true);
    try {
      let proofPayload: Base64FilePayload | undefined;
      if (commProofFile) {
        proofPayload = await readFileAsBase64(commProofFile);
      }
      await api.submitCommissionPayment({
        ledgerId: payingLedger.Ledger_ID,
        paymentRef: commPayRef.trim(),
        proofFile: proofPayload
      });
      onToast('success', 'Commission payment submitted for Admin settlement approval.');
      setPayingLedger(null);
      setCommPayRef('');
      setCommProofFile(null);
      await loadDashboard();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to submit commission payment.');
    } finally {
      setSubmittingCommPay(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bizName.trim()) {
      onToast('error', 'Business name is required.');
      return;
    }
    setSavingProfile(true);
    try {
      await api.updateMyProviderProfile({
        businessName: bizName.trim(),
        bio: bizBio.trim(),
        categoryIds: bizCatIds,
        localityIds: bizLocIds
      });
      onToast('success', 'Provider profile updated.');
      await loadDashboard();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const provider = data?.profile.provider;
  const isVerified = provider?.KYC_Status === 'Verified';
  const hasActiveSub = Boolean(data?.profile.activeSubscription);

  // Table Columns
  const jobColumns: TableColumn<ServiceRequest>[] = [
    {
      key: 'Title',
      header: 'Job Request',
      render: (r) => (
        <div className="space-y-0.5">
          <p className="font-bold text-slate-900">{r.Title}</p>
          <p className="text-xs text-slate-500">
            Customer: {r.Customer_Name || r.Customer_ID} &bull; {r.Locality_Name}
          </p>
          <p className="text-[11px] text-slate-400 font-mono">REQ: {r.Request_ID}</p>
        </div>
      )
    },
    {
      key: 'Status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.Status} />
    },
    {
      key: 'Amount',
      header: 'Quoted / Final',
      render: (r) => (
        <div className="tabular-nums">
          <p className="font-bold text-slate-900">
            {r.Final_Amount > 0
              ? formatCurrency(r.Final_Amount, currencySymbol)
              : r.Quoted_Amount > 0
              ? formatCurrency(r.Quoted_Amount, currencySymbol)
              : '—'}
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
          {r.Status === 'Pending_Quote' && (
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                setQuotingReq(r);
                setQuotedAmount('');
                setQuoteScheduledDate(r.Scheduled_Date || '');
              }}
            >
              Send Quote
            </Button>
          )}

          {r.Status === 'Accepted' && (
            <Button size="sm" variant="secondary" onClick={() => handleStartJob(r.Request_ID)}>
              <Play className="h-3 w-3" />
              Start Work
            </Button>
          )}

          {['Accepted', 'In_Progress'].includes(r.Status) && (
            <Button
              size="sm"
              variant="primary"
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={() => {
                setCompletingReq(r);
                setFinalAmount(String(r.Quoted_Amount || ''));
              }}
            >
              Mark Completed
            </Button>
          )}
        </div>
      )
    }
  ];

  const ledgerColumns: TableColumn<CommissionLedger>[] = [
    {
      key: 'Ledger_ID',
      header: 'Invoice ID',
      render: (l) => (
        <div>
          <p className="font-mono font-bold text-slate-900">{l.Ledger_ID}</p>
          <p className="text-[11px] text-slate-400">REQ: {l.Request_ID}</p>
        </div>
      )
    },
    {
      key: 'Amounts',
      header: 'Job Amount & Rate',
      render: (l) => (
        <div className="tabular-nums">
          <p className="font-semibold text-slate-900">
            Job: {formatCurrency(l.Job_Amount, currencySymbol)}
          </p>
          <p className="text-xs text-slate-500">Rate: {l.Commission_Pct}%</p>
        </div>
      )
    },
    {
      key: 'Commission_Due',
      header: 'Commission Due',
      render: (l) => (
        <div className="tabular-nums">
          <p className="text-base font-extrabold text-blue-700">
            {formatCurrency(l.Commission_Due, currencySymbol)}
          </p>
          <p className="text-[11px] text-slate-500">Due: {formatDateOnly(l.Due_Date)}</p>
        </div>
      )
    },
    {
      key: 'Status',
      header: 'Status',
      render: (l) => <StatusBadge status={l.Status} />
    },
    {
      key: 'Actions',
      header: 'Settlement',
      render: (l) => (
        <div>
          {l.Status === 'Unpaid' ? (
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                setPayingLedger(l);
                setCommPayRef('');
                setCommProofFile(null);
              }}
            >
              Submit Payment
            </Button>
          ) : l.Status === 'Pending_Approval' ? (
            <span className="text-xs text-amber-700 font-semibold">Ref: {l.Payment_Ref}</span>
          ) : (
            <span className="text-xs text-emerald-700 font-semibold">Settled</span>
          )}
        </div>
      )
    }
  ];

  if (loading || !data || !provider) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <LoadingSkeleton lines={8} />
      </div>
    );
  }

  const unpaidLedgerCount = data.commissionLedger.filter((l) => l.Status === 'Unpaid').length;
  const pendingQuoteCount = data.jobs.filter((j) => j.Status === 'Pending_Quote').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* HEADER & COMPLIANCE BANNER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {provider.Business_Name}
            </h1>
            <Badge tone={isVerified ? 'emerald' : 'amber'}>
              {isVerified ? 'KYC Verified' : 'KYC Pending Verification'}
            </Badge>
          </div>
          <p className="text-sm text-slate-600">
            Provider Command Centre &bull; Rating:{' '}
            <strong className="text-slate-900">{provider.Avg_Rating || 'New'}</strong> &bull;
            Completed Jobs: <strong className="text-slate-900">{provider.Completed_Jobs}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isVerified && (
            <Button
              variant="primary"
              className="bg-amber-600 hover:bg-amber-700"
              onClick={() => setIsKycModalOpen(true)}
            >
              <Upload className="h-4 w-4" />
              Upload KYC Docs
            </Button>
          )}
          <Button variant="outline" onClick={() => setIsSubPayModalOpen(true)}>
            <CreditCard className="h-4 w-4" />
            {hasActiveSub ? 'Manage Plan' : 'Activate Subscription'}
          </Button>
        </div>
      </div>

      {/* COMPLIANCE ALERT NOTICES */}
      {!isVerified && (
        <AlertBanner
          variant="warning"
          title="Account Pending Verification"
          message="Upload your trade license and photo ID in the Verification tab. Your public directory badge activates as soon as an administrator audits your documents."
        />
      )}

      {isVerified && !hasActiveSub && (
        <AlertBanner
          variant="info"
          title="Subscription Required to Receive New Local Job Leads"
          message="Your KYC documents are verified! Activate a subscription tier below to start receiving real-time customer requests in your covered localities."
        />
      )}

      {unpaidLedgerCount > 0 && (
        <AlertBanner
          variant="warning"
          title="Outstanding Completed-Job Commission Invoices"
          message={`You have ${unpaidLedgerCount} unpaid commission invoice(s). Settle within 7 days to maintain uninterrupted lead dispatch.`}
        />
      )}

      {/* KPI STAT CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Pending Quotes"
          value={pendingQuoteCount}
          subtitle="Customer requests needing quote"
          icon={<Clock className="h-5 w-5" />}
        />
        <StatCard
          label="Active Plan"
          value={data.profile.activePlan?.Name || 'None'}
          subtitle={
            data.profile.activeSubscription
              ? `Expires ${formatDateOnly(data.profile.activeSubscription.End_Date)}`
              : 'Inactive'
          }
          icon={<CreditCard className="h-5 w-5" />}
        />
        <StatCard
          label="Demand Opportunities"
          value={data.opportunityGaps.length}
          subtitle="Unmet gaps in your zones"
          icon={<Compass className="h-5 w-5" />}
        />
        <StatCard
          label="Commission Invoices"
          value={data.commissionLedger.length}
          subtitle={`${unpaidLedgerCount} unpaid`}
          icon={<FileText className="h-5 w-5" />}
        />
      </div>

      {/* TABS */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-6 overflow-x-auto" aria-label="Provider Tabs">
          {[
            { id: 'jobs', label: `Matched Jobs (${data.jobs.length})` },
            { id: 'radar', label: `Demand Gap Radar (${data.opportunityGaps.length})` },
            { id: 'subscription', label: 'Subscription Plan' },
            { id: 'ledger', label: `Commission Ledger (${data.commissionLedger.length})` },
            { id: 'kyc', label: `KYC Vault (${data.profile.kycFiles.length})` },
            { id: 'profile', label: 'Coverage & Profile' }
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

      {/* 1. JOBS TAB */}
      {activeTab === 'jobs' && (
        <div className="space-y-4">
          <DataTable
            columns={jobColumns}
            data={data.jobs}
            rowKey={(j) => j.Request_ID}
            emptyTitle="No Job Requests Yet"
            emptyDescription="New customer service requests from your covered localities will appear here in real time."
          />
        </div>
      )}

      {/* 2. DEMAND GAP RADAR TAB */}
      {activeTab === 'radar' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Local Demand Gap Radar</h2>
            <p className="text-sm text-slate-600">
              Unmet services repeatedly searched by residents in your selected localities and categories.
            </p>
          </div>

          {data.opportunityGaps.length === 0 ? (
            <EmptyState
              title="No Unmet Gaps in Your Current Zones"
              description="Expand your covered localities or service categories to discover additional unmet demand clusters."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {data.opportunityGaps.map((gap) => (
                <Card key={gap.Gap_ID} className="flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <StatusBadge status={gap.Status} />
                      <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full tabular-nums">
                        Gap Score: {gap.Gap_Score}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900">{gap.Service_Title}</h3>
                    <p className="text-xs text-slate-500">
                      {gap.Locality_Name} &bull; {gap.Category_Name}
                    </p>
                    <p className="text-xs text-slate-600 line-clamp-3">{gap.Description}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 tabular-nums">
                    <span>{gap.Search_Count} searches</span>
                    <span>{gap.Upvote_Count} watchers</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onNavigate(`/gaps?id=${gap.Gap_ID}`)}
                    >
                      Inspect Gap
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. SUBSCRIPTION TAB */}
      {activeTab === 'subscription' && (
        <div className="space-y-6 max-w-4xl">
          <Card className="p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Active Membership Status</h2>
                <p className="text-xs text-slate-500">
                  Recurring plan grants verified badge and lead delivery
                </p>
              </div>
              <Button variant="primary" onClick={() => setIsSubPayModalOpen(true)}>
                {hasActiveSub ? 'Renew or Upgrade Plan' : 'Select Plan & Pay'}
              </Button>
            </div>

            {data.profile.activeSubscription ? (
              <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-900 text-lg">
                    {data.profile.activePlan?.Name || data.profile.activeSubscription.Plan_ID}
                  </span>
                  <Badge tone="emerald">Active</Badge>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-emerald-800 tabular-nums pt-1">
                  <div>
                    <span className="block text-emerald-600">Rate:</span>
                    <strong>{data.profile.activePlan?.Commission_Pct}% Commission</strong>
                  </div>
                  <div>
                    <span className="block text-emerald-600">Localities:</span>
                    <strong>Up to {data.profile.activePlan?.Max_Localities}</strong>
                  </div>
                  <div>
                    <span className="block text-emerald-600">Active Since:</span>
                    <span>{formatDateOnly(data.profile.activeSubscription.Start_Date)}</span>
                  </div>
                  <div>
                    <span className="block text-emerald-600">Expires:</span>
                    <strong>{formatDateOnly(data.profile.activeSubscription.End_Date)}</strong>
                  </div>
                </div>
              </div>
            ) : (
              <AlertBanner
                variant="warning"
                title="No Active Subscription"
                message="Choose a plan tier below and submit your payment reference to start receiving leads."
              />
            )}
          </Card>

          <Card className="p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Subscription History</h3>
            {data.profile.subscriptions.length === 0 ? (
              <p className="text-xs text-slate-500">No previous subscription payments.</p>
            ) : (
              <div className="divide-y divide-slate-100 text-sm">
                {data.profile.subscriptions.map((s) => (
                  <div key={s.Sub_ID} className="py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">
                        {s.Plan_ID} &bull; {formatCurrency(s.Amount, currencySymbol)}
                      </p>
                      <p className="text-xs text-slate-400">
                        Ref: {s.Payment_Ref} &bull; {formatDateOnly(s.Created_At)}
                      </p>
                    </div>
                    <StatusBadge status={s.Status} />
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* 4. COMMISSION LEDGER TAB */}
      {activeTab === 'ledger' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Completed-Job Commission Ledger</h2>
              <p className="text-xs text-slate-500">
                Itemized invoices generated automatically upon verified customer completion
              </p>
            </div>
            <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-900">
              Payment Instructions:{' '}
              <strong>{bootstrap?.settings.PAYMENT_INSTRUCTIONS}</strong>
            </div>
          </div>

          <DataTable
            columns={ledgerColumns}
            data={data.commissionLedger}
            rowKey={(l) => l.Ledger_ID}
            emptyTitle="No Commission Invoices"
            emptyDescription="Commission is recorded only after genuine completed customer jobs."
          />
        </div>
      )}

      {/* 5. KYC VAULT TAB */}
      {activeTab === 'kyc' && (
        <div className="max-w-3xl space-y-6">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Private Document Vault</h2>
                <p className="text-xs text-slate-500">
                  Stored securely in private Google Drive folders; audited only by administrators.
                </p>
              </div>
              <Button variant="primary" onClick={() => setIsKycModalOpen(true)}>
                <Upload className="h-4 w-4" />
                Upload New Document
              </Button>
            </div>

            {provider.KYC_Notes && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
                <strong>Admin Review Notes:</strong> {provider.KYC_Notes}
              </div>
            )}

            {data.profile.kycFiles.length === 0 ? (
              <EmptyState
                title="No KYC Documents Uploaded"
                description="Upload trade licenses, insurance certificates, or government photo ID to earn verified status."
                action={
                  <Button onClick={() => setIsKycModalOpen(true)}>Upload First Document</Button>
                }
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {data.profile.kycFiles.map((file) => (
                  <div key={file.fileId} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <FileCheck className="h-5 w-5 text-emerald-600 shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{file.name}</p>
                        <p className="text-xs text-slate-400">
                          {Math.round(file.size / 1024)} KB &bull; Uploaded{' '}
                          {formatDateOnly(file.createdAt)}
                        </p>
                      </div>
                    </div>
                    <Badge tone="emerald">Stored in Drive</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* 6. PROFILE TAB */}
      {activeTab === 'profile' && (
        <Card className="max-w-2xl p-6 space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900">Provider Scope &amp; Profile</h2>
            <p className="text-xs text-slate-500">
              Manage your trading name, bio, and covered localities
            </p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Business / Trading Name
              </label>
              <input
                type="text"
                required
                value={bizName}
                onChange={(e) => setBizName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Business Bio &amp; Stated Credentials
              </label>
              <textarea
                rows={4}
                value={bizBio}
                onChange={(e) => setBizBio(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Covered Service Categories
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 border border-slate-200 rounded-lg">
                {bootstrap?.categories.map((c) => (
                  <label
                    key={c.Category_ID}
                    className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={bizCatIds.includes(c.Category_ID)}
                      onChange={(e) => {
                        if (e.target.checked) setBizCatIds([...bizCatIds, c.Category_ID]);
                        else setBizCatIds(bizCatIds.filter((id) => id !== c.Category_ID));
                      }}
                      className="rounded text-blue-600"
                    />
                    <span className="truncate">{c.Name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Covered Localities (Max {data.profile.activePlan?.Max_Localities || 1} on current
                plan)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 border border-slate-200 rounded-lg">
                {bootstrap?.localities.map((l) => (
                  <label
                    key={l.Locality_ID}
                    className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={bizLocIds.includes(l.Locality_ID)}
                      onChange={(e) => {
                        if (e.target.checked) setBizLocIds([...bizLocIds, l.Locality_ID]);
                        else setBizLocIds(bizLocIds.filter((id) => id !== l.Locality_ID));
                      }}
                      className="rounded text-blue-600"
                    />
                    <span className="truncate">
                      {l.Name} ({l.Postal_Code})
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <Button type="submit" variant="primary" isLoading={savingProfile}>
              Save Provider Scope
            </Button>
          </form>
        </Card>
      )}

      {/* SUBMIT QUOTE MODAL */}
      <Modal
        isOpen={Boolean(quotingReq)}
        onClose={() => setQuotingReq(null)}
        title={`Submit Quote for "${quotingReq?.Title || ''}"`}
      >
        {quotingReq && (
          <form onSubmit={handleQuoteSubmit} className="space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
              <strong>Customer Scope:</strong> {quotingReq.Description}
            </p>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Quoted Amount ({currencySymbol}) *
              </label>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                value={quotedAmount}
                onChange={(e) => setQuotedAmount(e.target.value)}
                placeholder="250.00"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Proposed Execution Date (Optional)
              </label>
              <input
                type="date"
                value={quoteScheduledDate}
                onChange={(e) => setQuoteScheduledDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setQuotingReq(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={submittingQuote}>
                Send Quote to Customer
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* MARK COMPLETED MODAL */}
      <Modal
        isOpen={Boolean(completingReq)}
        onClose={() => setCompletingReq(null)}
        title="Mark Job Completed"
      >
        {completingReq && (
          <form onSubmit={handleCompleteSubmit} className="space-y-4">
            <p className="text-sm text-slate-600">
              Specify the final verified billable amount for <strong>&ldquo;{completingReq.Title}&rdquo;</strong>.
              This amount is sent to the customer for completion confirmation and determines the commission ledger entry.
            </p>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Final Job Amount ({currencySymbol}) *
              </label>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                value={finalAmount}
                onChange={(e) => setFinalAmount(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none font-bold text-slate-900"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setCompletingReq(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={submittingComplete}>
                Mark Completed
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* KYC UPLOAD MODAL */}
      <Modal
        isOpen={isKycModalOpen}
        onClose={() => setIsKycModalOpen(false)}
        title="Upload Verification Credentials to Private Google Drive"
      >
        <form onSubmit={handleKycUpload} className="space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Upload trade licenses, insurance policy documents, or government photo ID. Allowed
            formats: PDF, JPG, PNG (Max 3 MB). Files are stored privately in Google Drive.
          </p>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Select Document *
            </label>
            <input
              type="file"
              required
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => setKycFile(e.target.files ? e.target.files[0] : null)}
              className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setIsKycModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={uploadingKyc}>
              Upload to Drive
            </Button>
          </div>
        </form>
      </Modal>

      {/* SUBSCRIPTION PAYMENT MODAL */}
      <Modal
        isOpen={isSubPayModalOpen}
        onClose={() => setIsSubPayModalOpen(false)}
        title="Submit Provider Subscription Payment Reference"
      >
        <form onSubmit={handleSubPaymentSubmit} className="space-y-4">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-900 leading-relaxed">
            <strong>Payment Instructions:</strong> {bootstrap?.settings.PAYMENT_INSTRUCTIONS}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Select Plan Tier *
            </label>
            <select
              required
              value={selectedPlanId}
              onChange={(e) => setSelectedPlanId(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
            >
              <option value="">Select Plan Tier</option>
              {bootstrap?.plans.map((p) => (
                <option key={p.Plan_ID} value={p.Plan_ID}>
                  {p.Name} — {formatCurrency(p.Price, currencySymbol)} /{' '}
                  {p.Billing_Cycle.toLowerCase()} ({p.Commission_Pct}% Commission)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Payment Transaction Reference *
            </label>
            <input
              type="text"
              required
              value={subPayRef}
              onChange={(e) => setSubPayRef(e.target.value)}
              placeholder="e.g., Bank Ref TXN-998234 or UPI ID"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Payment Proof Screenshot / Receipt (Optional, max 3 MB)
            </label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => setSubProofFile(e.target.files ? e.target.files[0] : null)}
              className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setIsSubPayModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={submittingSubPay}>
              Submit for Approval
            </Button>
          </div>
        </form>
      </Modal>

      {/* COMMISSION SETTLEMENT PAYMENT MODAL */}
      <Modal
        isOpen={Boolean(payingLedger)}
        onClose={() => setPayingLedger(null)}
        title="Submit Commission Payment Reference"
      >
        {payingLedger && (
          <form onSubmit={handleCommPaymentSubmit} className="space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
              Settling Invoice <strong>{payingLedger.Ledger_ID}</strong> &bull; Commission Due:{' '}
              <strong className="text-blue-700">
                {formatCurrency(payingLedger.Commission_Due, currencySymbol)}
              </strong>
            </p>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Transaction Reference / Bank Transfer Ref *
              </label>
              <input
                type="text"
                required
                value={commPayRef}
                onChange={(e) => setCommPayRef(e.target.value)}
                placeholder="e.g., IMPS/UPI Ref 1092837465"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Receipt File (Optional, max 3 MB)
              </label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setCommProofFile(e.target.files ? e.target.files[0] : null)}
                className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setPayingLedger(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={submittingCommPay}>
                Submit Settlement
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
