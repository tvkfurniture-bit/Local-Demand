export type UserRole = 'Customer' | 'Provider' | 'Admin';
export type UserStatus = 'Active' | 'Suspended';
export type KycStatus = 'Pending' | 'Verified' | 'Rejected' | 'Suspended';
export type GapStatus = 'Unmet' | 'Recruiting' | 'Supply_Available' | 'Resolved';
export type BillingCycle = 'Monthly' | 'Quarterly' | 'Annual';
export type SubStatus = 'Pending_Approval' | 'Active' | 'Expired' | 'Rejected';
export type JobStatus =
  | 'Pending_Quote'
  | 'Quoted'
  | 'Accepted'
  | 'In_Progress'
  | 'Provider_Completed'
  | 'Confirmed_Completed'
  | 'Disputed'
  | 'Cancelled';
export type CommissionStatus = 'Unpaid' | 'Pending_Approval' | 'Paid' | 'Waived';
export type TicketStatus = 'Open' | 'In_Review' | 'Resolved';
export type TicketCategory = 'General' | 'Dispute' | 'Verification' | 'Billing';
export type NotifType = 'Info' | 'Alert' | 'Success' | 'Action';

export interface ApiError {
  code: string;
  message: string;
}

export interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: ApiError;
  meta?: {
    timestamp: string;
  };
}

export interface UserProfile {
  User_ID: string;
  Full_Name: string;
  Email: string;
  Phone: string;
  Role: UserRole;
  Locality: string;
  Referral_Code: string;
  Referred_By: string;
  Status: UserStatus;
  Created_At: string;
  Last_Login: string;
}

export interface AuthSession {
  token: string;
  expiresAt: string;
  user: UserProfile;
}

export interface MeSummaryResponse {
  user: UserProfile;
  unreadNotifications: number;
  referralStats: {
    referralCode: string;
    referredSignups: number;
  };
}

export interface Locality {
  Locality_ID: string;
  Name: string;
  City: string;
  Postal_Code: string;
  Is_Active: boolean | string;
}

export interface Category {
  Category_ID: string;
  Name: string;
  Slug: string;
  Description: string;
  Default_Commission_Pct: number;
  Is_Active: boolean | string;
}

export interface SubscriptionPlan {
  Plan_ID: string;
  Name: string;
  Billing_Cycle: BillingCycle;
  Price: number;
  Currency: string;
  Max_Localities: number;
  Commission_Pct: number;
  Min_Commission_Fee: number;
  Features_JSON?: string;
  Features?: string[];
  Is_Active: boolean | string;
}

export interface PublicSettings {
  PLATFORM_NAME: string;
  CURRENCY_CODE: string;
  CURRENCY_SYMBOL: string;
  DEFAULT_COMMISSION_PCT: number;
  PAYMENT_INSTRUCTIONS: string;
  SUPPORT_EMAIL: string;
  SOCIAL_LINKEDIN: string;
  SOCIAL_X: string;
  SOCIAL_FACEBOOK: string;
  SOCIAL_INSTAGRAM: string;
}

export interface BootstrapData {
  localities: Locality[];
  categories: Category[];
  plans: SubscriptionPlan[];
  settings: PublicSettings;
  stats: {
    verifiedProvidersCount: number;
    unmetGapsCount: number;
    totalGapsTracked: number;
    confirmedCompletedJobs: number;
  };
}

export interface DemandGap {
  Gap_ID: string;
  Service_Title: string;
  Category_ID: string;
  Category_Name: string;
  Locality_ID: string;
  Locality_Name: string;
  Description: string;
  Search_Count: number;
  Upvote_Count: number;
  Request_Count: number;
  Gap_Score: number;
  Status: GapStatus;
  AI_Cluster_Label: string;
  User_Has_Upvoted: boolean;
  Created_At: string;
  Updated_At: string;
}

export interface PublicProvider {
  Provider_ID: string;
  Business_Name: string;
  Bio: string;
  Category_IDs: string[];
  Category_Names: string[];
  Locality_IDs: string[];
  Locality_Names: string[];
  KYC_Status: KycStatus;
  Has_Active_Subscription: boolean;
  Avg_Rating: number;
  Completed_Jobs: number;
  Updated_At: string;
}

export interface SearchMarketplaceResponse {
  providers: PublicProvider[];
  matchingGaps: DemandGap[];
  loggedSignal: boolean;
  capturedGap: DemandGap | null;
}

export interface GapDetailResponse {
  gap: DemandGap;
  availableProviders: PublicProvider[];
  relatedGaps: DemandGap[];
}

export interface VerifiedReview {
  Request_ID: string;
  Service_Title: string;
  Reviewer_Display: string;
  Rating: number;
  Review: string;
  Completed_At: string;
}

export interface ProviderDetailResponse {
  provider: PublicProvider;
  verifiedReviews: VerifiedReview[];
  relatedProviders: PublicProvider[];
}

export interface KycFileMeta {
  fileId: string;
  name: string;
  mimeType: string;
  size: number;
  createdAt: string;
}

export interface ProviderSubscription {
  Sub_ID: string;
  Provider_ID: string;
  Plan_ID: string;
  Amount: number;
  Start_Date: string;
  End_Date: string;
  Payment_Ref: string;
  Payment_Proof_Drive_ID: string;
  Status: SubStatus;
  Approved_By: string;
  Created_At: string;
}

export interface ProviderRecord {
  Provider_ID: string;
  User_ID: string;
  Business_Name: string;
  Bio: string;
  Category_IDs: string[];
  Locality_IDs: string[];
  KYC_Status: KycStatus;
  KYC_Drive_Folder_ID: string;
  KYC_Notes: string;
  Avg_Rating: number;
  Completed_Jobs: number;
  Active_Plan_ID: string;
  Updated_At: string;
}

export interface ServiceRequest {
  Request_ID: string;
  Customer_ID: string;
  Provider_ID: string;
  Provider_Name?: string;
  Customer_Name?: string;
  Category_ID: string;
  Category_Name?: string;
  Locality_ID: string;
  Locality_Name?: string;
  Gap_ID: string;
  Title: string;
  Description: string;
  Quoted_Amount: number;
  Final_Amount: number;
  Status: JobStatus;
  Scheduled_Date: string;
  Customer_Rating: number;
  Customer_Review: string;
  UTM_Source: string;
  UTM_Campaign: string;
  Created_At: string;
  Updated_At: string;
}

export interface CommissionLedger {
  Ledger_ID: string;
  Request_ID: string;
  Provider_ID: string;
  Provider_Name?: string;
  Job_Amount: number;
  Commission_Pct: number;
  Commission_Due: number;
  Payment_Ref: string;
  Payment_Proof_Drive_ID: string;
  Invoice_Drive_ID: string;
  Status: CommissionStatus;
  Due_Date: string;
  Settled_At: string;
  Approved_By: string;
  Created_At: string;
}

export interface ProviderDashboardData {
  profile: {
    provider: ProviderRecord;
    subscriptions: ProviderSubscription[];
    activeSubscription: ProviderSubscription | null;
    activePlan: SubscriptionPlan | null;
    kycFiles: KycFileMeta[];
  };
  jobs: ServiceRequest[];
  commissionLedger: CommissionLedger[];
  opportunityGaps: DemandGap[];
}

export interface NotificationItem {
  Notif_ID: string;
  User_ID: string;
  Title: string;
  Message: string;
  Type: NotifType;
  Link_Route: string;
  Is_Read: boolean;
  Created_At: string;
}

export interface NotificationsResponse {
  items: NotificationItem[];
  unreadCount: number;
}

export interface SupportTicket {
  Ticket_ID: string;
  User_ID: string;
  Email: string;
  Subject: string;
  Category: TicketCategory;
  Message: string;
  Status: TicketStatus;
  Admin_Reply: string;
  Created_At: string;
  Updated_At: string;
}

export interface ExpenseRecord {
  Expense_ID: string;
  Category: string;
  Description: string;
  Amount: number;
  Currency: string;
  Date: string;
  Recorded_By: string;
  Receipt_Drive_ID: string;
  Created_At: string;
}

export interface AuditLogEntry {
  Log_ID: string;
  Actor_ID: string;
  Actor_Role: string;
  Action: string;
  Target_Type: string;
  Target_ID: string;
  Details_JSON: string;
  Severity: 'Audit' | 'Automation' | 'Error';
  Created_At: string;
}

export interface AdminOverview {
  users: {
    total: number;
    customers: number;
    providers: number;
    admins: number;
  };
  providers: {
    total: number;
    pendingKyc: number;
    verified: number;
    activeSubscriptions: number;
    pendingSubApprovals: number;
  };
  marketplace: {
    totalGaps: number;
    unmetGaps: number;
    totalRequests: number;
    completedJobs: number;
    completedGmv: number;
    disputedJobs: number;
    openSupportTickets: number;
  };
  financials: {
    subscriptionRevenue: number;
    commissionPaid: number;
    commissionPending: number;
    pendingCommissionApprovals: number;
    grossVerifiedRevenue: number;
    totalExpenses: number;
    netOperatingMargin: number;
  };
  growthExperiments: {
    qualifiedGapsCount: number;
    gapSupplyFillRatePct: number;
    waitlistToRequestCount: number;
    referredUsersCount: number;
    referralSharePct: number;
    utmSources: Record<string, number>;
  };
}

export interface AdminProviderRecord extends ProviderRecord {
  KYC_Files: KycFileMeta[];
  User: UserProfile | null;
  Subscriptions: ProviderSubscription[];
}

export interface AdminUserRecord extends UserProfile {
  Referral_Count: number;
  Requests_Count: number;
}

export interface AutomationStatus {
  triggers: { handler: string; eventType: string; triggerId: string }[];
  emailQuota: {
    remainingDailyQuota: number;
    safetyReserve: number;
    canSendNormal: boolean;
    canSendUrgent: boolean;
  };
  geminiConfigured: boolean;
  recentLogs: AuditLogEntry[];
}

export interface AdminCatalogueData {
  localities: Locality[];
  categories: Category[];
  plans: SubscriptionPlan[];
  settings: Record<string, string>;
}

export interface Base64FilePayload {
  fileName: string;
  mimeType: string;
  base64Data: string;
}
