import { FRONTEND_CONFIG, isBackendConfigured } from '../config/appConfig';
import {
  AdminCatalogueData,
  AdminOverview,
  AdminProviderRecord,
  AdminUserRecord,
  ApiResponse,
  AuditLogEntry,
  AuthSession,
  AutomationStatus,
  Base64FilePayload,
  BillingCycle,
  BootstrapData,
  CommissionLedger,
  CommissionStatus,
  DemandGap,
  ExpenseRecord,
  GapDetailResponse,
  GapStatus,
  KycStatus,
  MeSummaryResponse,
  NotificationsResponse,
  ProviderDashboardData,
  ProviderDetailResponse,
  PublicProvider,
  SearchMarketplaceResponse,
  ServiceRequest,
  SupportTicket,
  TicketCategory,
  TicketStatus,
  UserProfile,
  UserRole,
  UserStatus
} from '../types';

export class ApiClientError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
  }
}

function getClientHint(): string {
  try {
    return (navigator.userAgent || '').slice(0, 120);
  } catch {
    return '';
  }
}

function getStoredToken(): string {
  try {
    const raw = sessionStorage.getItem(FRONTEND_CONFIG.SESSION_STORAGE_KEY);
    if (!raw) return '';
    const parsed = JSON.parse(raw) as { token?: string };
    return parsed.token || '';
  } catch {
    return '';
  }
}

let onUnauthorizedCallback: (() => void) | null = null;

export function registerUnauthorizedHandler(handler: () => void): void {
  onUnauthorizedCallback = handler;
}

async function callApi<T>(action: string, payload: Record<string, unknown> = {}, explicitToken?: string): Promise<T> {
  if (!isBackendConfigured()) {
    throw new ApiClientError(
      'CONFIG_MISSING',
      'Backend API URL is not configured. Set VITE_APPS_SCRIPT_URL in your environment configuration.'
    );
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), FRONTEND_CONFIG.REQUEST_TIMEOUT_MS);

  try {
    const token = explicitToken !== undefined ? explicitToken : getStoredToken();
    const response = await fetch(FRONTEND_CONFIG.API_URL, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify({
        action,
        token,
        clientHint: getClientHint(),
        payload
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      throw new ApiClientError('HTTP_ERROR', `Server returned HTTP ${response.status}`);
    }

    const json = (await response.json()) as ApiResponse<T>;
    if (!json.ok) {
      const code = json.error?.code || 'API_ERROR';
      const msg = json.error?.message || 'Request failed.';
      if (code === 'UNAUTHORIZED' && token && onUnauthorizedCallback) {
        onUnauthorizedCallback();
      }
      throw new ApiClientError(code, msg);
    }

    return json.data as T;
  } catch (err) {
    if (err instanceof ApiClientError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiClientError('TIMEOUT', 'The request timed out. Please try again.');
    }
    throw new ApiClientError(
      'NETWORK_ERROR',
      err instanceof Error ? err.message : 'Network error connecting to backend.'
    );
  } finally {
    window.clearTimeout(timer);
  }
}

export const api = {
  // --- PUBLIC ---
  getPublicBootstrap: () => callApi<BootstrapData>('getPublicBootstrap'),

  searchMarketplace: (payload: { queryText?: string; categoryId?: string; localityId?: string }) =>
    callApi<SearchMarketplaceResponse>('searchMarketplace', payload),

  listDemandGaps: (filters: { categoryId?: string; localityId?: string; status?: string; search?: string } = {}) =>
    callApi<DemandGap[]>('listDemandGaps', filters),

  getGapDetails: (gapId: string) => callApi<GapDetailResponse>('getGapDetails', { gapId }),

  listPublicProviders: (filters: { categoryId?: string; localityId?: string; search?: string; onlyActiveSub?: boolean } = {}) =>
    callApi<PublicProvider[]>('listPublicProviders', filters),

  getPublicProviderDetail: (providerId: string) =>
    callApi<ProviderDetailResponse>('getPublicProviderDetail', { providerId }),

  createSupportTicket: (payload: { email: string; subject: string; category: TicketCategory; message: string }) =>
    callApi<SupportTicket>('createSupportTicket', payload),

  // --- AUTH ---
  register: (payload: {
    fullName: string;
    email: string;
    phone?: string;
    password: string;
    role: Extract<UserRole, 'Customer' | 'Provider'>;
    localityId?: string;
    referredBy?: string;
    utmSource?: string;
    utmCampaign?: string;
    businessName?: string;
    bio?: string;
    categoryIds?: string[];
    localityIds?: string[];
  }) => callApi<AuthSession>('register', payload),

  login: (payload: { email: string; password: string }) => callApi<AuthSession>('login', payload),

  requestPasswordReset: (payload: { email: string }) =>
    callApi<{ ok: boolean; message: string }>('requestPasswordReset', payload),

  confirmPasswordReset: (payload: { email: string; otp: string; newPassword: string }) =>
    callApi<{ ok: boolean; message: string }>('confirmPasswordReset', payload),

  logout: (token?: string) => callApi<{ loggedOut: boolean }>('logout', {}, token),

  getMe: () => callApi<MeSummaryResponse>('getMe'),

  updateMyAccount: (payload: { fullName?: string; phone?: string; localityId?: string }) =>
    callApi<UserProfile>('updateMyAccount', payload),

  // --- NOTIFICATIONS & SUPPORT ---
  getMyNotifications: () => callApi<NotificationsResponse>('getMyNotifications'),

  markNotificationRead: (notifId: string) => callApi('markNotificationRead', { notifId }),

  markAllNotificationsRead: () => callApi<{ markedCount: number }>('markAllNotificationsRead'),

  getMySupportTickets: () => callApi<SupportTicket[]>('getMySupportTickets'),

  // --- DEMAND GAPS & AI HELPER ---
  reportDemandGap: (payload: {
    serviceTitle: string;
    categoryId: string;
    localityId: string;
    description?: string;
  }) => callApi<{ created: boolean; mergedIntoExisting: boolean; gap: DemandGap }>('reportDemandGap', payload),

  toggleUpvoteGap: (gapId: string) =>
    callApi<{ upvoted: boolean; gap: DemandGap }>('toggleUpvoteGap', { gapId }),

  getMyWatchlist: () => callApi<DemandGap[]>('getMyWatchlist'),

  clarifyServiceScope: (payload: { title: string; description?: string; categoryName?: string }) =>
    callApi<{ usedAi: boolean; improvedDescription: string; checklist: string[] }>('clarifyServiceScope', payload),

  // --- CUSTOMER JOBS ---
  createServiceRequest: (payload: {
    providerId: string;
    categoryId: string;
    localityId: string;
    gapId?: string;
    title: string;
    description: string;
    scheduledDate?: string;
    utmSource?: string;
    utmCampaign?: string;
  }) => callApi<ServiceRequest>('createServiceRequest', payload),

  getMyCustomerRequests: () => callApi<ServiceRequest[]>('getMyCustomerRequests'),

  acceptQuote: (requestId: string) => callApi<ServiceRequest>('acceptQuote', { requestId }),

  customerConfirmCompletion: (payload: { requestId: string; rating: number; review?: string }) =>
    callApi<{ request: ServiceRequest; commissionLedger: CommissionLedger }>('customerConfirmCompletion', payload),

  updateJobExceptionStatus: (payload: { requestId: string; action: 'cancel' | 'dispute'; reason?: string }) =>
    callApi<ServiceRequest>('updateJobExceptionStatus', payload),

  // --- PROVIDER ---
  getMyProviderDashboard: () => callApi<ProviderDashboardData>('getMyProviderDashboard'),

  updateMyProviderProfile: (payload: {
    businessName: string;
    bio: string;
    categoryIds: string[];
    localityIds: string[];
  }) => callApi('updateMyProviderProfile', payload),

  uploadKycDocument: (payload: Base64FilePayload) =>
    callApi<{ savedFile: { fileId: string; name: string }; kycStatus: KycStatus }>('uploadKycDocument', payload as unknown as Record<string, unknown>),

  submitSubscriptionPayment: (payload: {
    planId: string;
    paymentRef: string;
    proofFile?: Base64FilePayload;
  }) => callApi('submitSubscriptionPayment', payload),

  submitQuote: (payload: { requestId: string; quotedAmount: number; scheduledDate?: string }) =>
    callApi<ServiceRequest>('submitQuote', payload),

  startJob: (requestId: string) => callApi<ServiceRequest>('startJob', { requestId }),

  providerCompleteJob: (payload: { requestId: string; finalAmount: number }) =>
    callApi<ServiceRequest>('providerCompleteJob', payload),

  submitCommissionPayment: (payload: {
    ledgerId: string;
    paymentRef: string;
    proofFile?: Base64FilePayload;
  }) => callApi<CommissionLedger>('submitCommissionPayment', payload),

  // --- ADMIN ---
  adminGetOverview: () => callApi<AdminOverview>('adminGetOverview'),

  adminListProviders: () => callApi<AdminProviderRecord[]>('adminListProviders'),

  adminGetProviderBrief: (providerId: string) =>
    callApi<{ usedAi: boolean; readinessSummary: string; verificationQuestions: string[] }>('adminGetProviderBrief', { providerId }),

  adminReviewProvider: (payload: {
    providerId: string;
    decision: Extract<KycStatus, 'Verified' | 'Rejected' | 'Suspended'>;
    notes?: string;
    scheduleCallIso?: string;
  }) => callApi('adminReviewProvider', payload),

  adminReviewSubscription: (payload: { subId: string; approve: boolean }) =>
    callApi('adminReviewSubscription', payload),

  adminListJobsAndLedger: () =>
    callApi<{ jobs: ServiceRequest[]; commissionLedger: CommissionLedger[] }>('adminListJobsAndLedger'),

  adminReviewCommission: (payload: {
    ledgerId: string;
    decision: Extract<CommissionStatus, 'Paid' | 'Unpaid' | 'Waived'>;
  }) => callApi<CommissionLedger>('adminReviewCommission', payload),

  adminListUsers: () => callApi<AdminUserRecord[]>('adminListUsers'),

  adminUpdateUserStatus: (payload: { userId: string; status: UserStatus; reason?: string }) =>
    callApi<UserProfile>('adminUpdateUserStatus', payload),

  adminUpdateGapStatus: (payload: { gapId: string; status: GapStatus }) =>
    callApi<DemandGap>('adminUpdateGapStatus', payload),

  adminRunAiCluster: () =>
    callApi<{ usedAi: boolean; updatedCount: number; summary: string; topOpportunities: string[] }>('adminRunAiCluster'),

  adminGetGrowthBrief: () =>
    callApi<{ usedAi: boolean; headline: string; recommendations: string[] }>('adminGetGrowthBrief'),

  adminListExpenses: () => callApi<ExpenseRecord[]>('adminListExpenses'),

  adminAddExpense: (payload: { category: string; description: string; amount: number; date: string }) =>
    callApi<ExpenseRecord>('adminAddExpense', payload),

  adminGetCatalogue: () => callApi<AdminCatalogueData>('adminGetCatalogue'),

  adminSaveLocality: (payload: {
    localityId?: string;
    name: string;
    city: string;
    postalCode: string;
    isActive?: boolean;
  }) => callApi('adminSaveLocality', payload),

  adminSaveCategory: (payload: {
    categoryId?: string;
    name: string;
    slug?: string;
    description: string;
    defaultCommissionPct: number;
    isActive?: boolean;
  }) => callApi('adminSaveCategory', payload),

  adminSavePlan: (payload: {
    planId?: string;
    name: string;
    billingCycle: BillingCycle;
    price: number;
    maxLocalities: number;
    commissionPct: number;
    minCommissionFee?: number;
    features?: string[];
    isActive?: boolean;
  }) => callApi('adminSavePlan', payload),

  adminUpdateSettings: (settings: Record<string, string>) =>
    callApi<Record<string, string>>('adminUpdateSettings', settings),

  adminListSupportTickets: () => callApi<SupportTicket[]>('adminListSupportTickets'),

  adminReplySupportTicket: (payload: {
    ticketId: string;
    status: TicketStatus;
    adminReply: string;
  }) => callApi<SupportTicket>('adminReplySupportTicket', payload),

  adminGetAuditLogs: (severity = 'All') =>
    callApi<AuditLogEntry[]>('adminGetAuditLogs', { severity }),

  adminGetAutomationStatus: () => callApi<AutomationStatus>('adminGetAutomationStatus'),

  adminRunAutomation: (jobKey: 'daily' | 'followups' | 'backup' | 'ai_cluster') =>
    callApi<Record<string, unknown>>('adminRunAutomation', { jobKey }),

  adminSendCampaign: (payload: {
    targetRole: 'All' | UserRole;
    localityId?: string;
    subject: string;
    message: string;
    dryRun?: boolean;
  }) =>
    callApi<{
      dryRun: boolean;
      matchedAudience: number;
      sendableNow?: number;
      remainingDailyQuota?: number;
      sentCount?: number;
      skippedCount?: number;
    }>('adminSendCampaign', payload)
};
