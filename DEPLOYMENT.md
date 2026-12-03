# Local Demand Gap Finder — Deployment & Operations Manual

This guide walks you through setting up and running **Local Demand Gap Finder** using 100% free Google infrastructure (Google Sheets, Apps Script, Drive, Gmail, Calendar, Gemini Free Tier) and free GitHub Pages static hosting.

---

## 1. Master Google Spreadsheet Setup

1. Open [Google Sheets](https://sheets.new) in your Google account and create a new blank spreadsheet.
2. Title the spreadsheet: `LocalDemandGapFinder_DB`.
3. Copy the **Spreadsheet ID** from the browser address bar:
   `https://docs.google.com/spreadsheets/d/`**`<SPREADSHEET_ID>`**`/edit`
4. Leave the spreadsheet open (the 17 structured sheets will be initialized automatically in Step 3).

---

## 2. Google Drive Vault Setup

1. Open [Google Drive](https://drive.google.com) and create three private folders:
   - `LDGF_KYC` (Private storage for provider trade licenses & photo IDs)
   - `LDGF_Backups` (Automated weekly master spreadsheet copies)
   - `LDGF_Invoices` (Itemized commission HTML invoices and payment proofs)
2. Open each folder, click the address bar, and note down their **Folder IDs**:
   `https://drive.google.com/drive/folders/`**`<FOLDER_ID>`**
3. Ensure each folder's sharing setting is **Restricted** (Private to you).

---

## 3. Google Apps Script Backend Deployment

1. Open [script.google.com](https://script.google.com) and create a **New project**.
2. Rename the project to `Local Demand Gap Finder Backend`.
3. Click the gear icon (**Project Settings**):
   - Check **"Show 'appsscript.json' manifest file in editor"**.
4. Return to the editor and paste the 13 backend files from the `backend/` folder into Apps Script:
   - `appsscript.json` (replace existing manifest)
   - `Config.gs`
   - `Database.gs`
   - `Security.gs`
   - `NotificationService.gs`
   - `GeminiService.gs`
   - `DemandService.gs`
   - `ProviderService.gs`
   - `JobCommissionService.gs`
   - `AutomationService.gs`
   - `AnalyticsService.gs`
   - `Main.gs`
   - `Tests.gs`
5. Configure **Script Properties**:
   - Go to **Project Settings** -> **Script Properties** -> **Add script property**.
   - Add the following keys:
     | Property Key | Value Description |
     |---|---|
     | `SPREADSHEET_ID` | Master Google Sheet ID from Step 1 |
     | `DRIVE_KYC_FOLDER_ID` | Drive Folder ID for `LDGF_KYC` from Step 2 |
     | `DRIVE_BACKUP_FOLDER_ID` | Drive Folder ID for `LDGF_Backups` from Step 2 |
     | `DRIVE_INVOICE_FOLDER_ID` | Drive Folder ID for `LDGF_Invoices` from Step 2 |
     | `ADMIN_SEED_EMAIL` | Your administrator email address |
     | `ADMIN_SEED_TEMP_PASSWORD` | Strong temporary password (min 8 chars) |
     | `GEMINI_API_KEY` | *(Optional)* Google AI Studio API key (from [aistudio.google.com](https://aistudio.google.com)) |
     | `GEMINI_MODEL` | *(Optional, default: `gemini-2.5-flash`)* |
     | `APP_BASE_URL` | Your GitHub Pages URL (e.g. `https://username.github.io/repo-name`) |
     | `CALENDAR_ID` | *(Optional, default: `primary`)* |
6. **Initialize the Database & Admin Account**:
   - In the Apps Script toolbar function dropdown, select **`setupDatabase`** and click **Run**.
   - Authorize Google permissions when prompted.
   - Return to your Google Sheet: verify that all 17 tabs (`Users`, `Sessions`, `Localities`, `Categories`, `Providers`, `Subscription_Plans`, `Subscriptions`, `Demand_Gaps`, `Gap_Upvotes`, `Search_Logs`, `Service_Requests`, `Commission_Ledger`, `Notifications`, `Support_Tickets`, `Audit_Logs`, `Settings`, `Expenses`) have been created with headers and starter taxonomy.
   - Select **`seedInitialAdmin`** in the dropdown and click **Run**.
   - Check **Script Properties**: confirm `ADMIN_SEED_TEMP_PASSWORD` was automatically deleted after creating the admin record.
7. **Install Automated Scheduled Triggers**:
   - Select **`setupAllTriggers`** in the dropdown and click **Run**.
   - This registers:
     - `triggerDailyMaintenance` (Daily at 2:00 AM UTC: score updates, session pruning, renewal & overdue reminders)
     - `triggerSixHourFollowups` (Every 6 hours: 48h stale quote & completion alerts)
     - `triggerWeeklyBackupAndAi` (Sundays at 3:00 AM UTC: Drive sheet copy & AI clustering)
8. **Run Test Suite**:
   - Select **`runAllBackendTests`** in the dropdown and click **Run**.
   - Open **Execution log** and verify all 8 test suites output `PASS`.
9. **Deploy as Web App**:
   - Click **Deploy** -> **New deployment**.
   - Select type: **Web app**.
   - Description: `Production v1.0.0`.
   - **Execute as**: `Me (your Google email)`.
   - **Who has access**: `Anyone`.
   - Click **Deploy** and copy the **Web App URL**:
     `https://script.google.com/macros/s/.../exec`

---

## 4. Frontend Setup & Local Testing

1. Open your terminal in the `frontend/` folder.
2. Install dependencies:
   ```bash
   npm install
