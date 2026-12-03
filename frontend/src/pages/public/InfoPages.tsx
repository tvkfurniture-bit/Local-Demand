import React, { useState } from 'react';
import {
  CheckCircle2,
  FileText,
  HelpCircle,
  Mail,
  MapPin,
  MessageSquare,
  Send,
  Shield,
  ShieldCheck,
  Sparkles,
  Users
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { BootstrapData, TicketCategory } from '../../types';
import { AlertBanner, Button, Card } from '../../components/ui/CommonUI';

interface InfoPageProps {
  bootstrap: BootstrapData | null;
  onNavigate: (path: string) => void;
  onToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

// --- ABOUT PAGE ---
export const AboutPage: React.FC<InfoPageProps> = ({ bootstrap, onNavigate }) => {
  const platformName = bootstrap?.settings.PLATFORM_NAME || 'Local Demand Gap Finder';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          About {platformName}
        </h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          The hyperlocal demand-intelligence engine connecting unmet neighbourhood service searches
          with audited, verified trade specialists.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="space-y-3">
          <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Sparkles className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Demand-First Discovery</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Instead of forcing providers into expensive blind bidding, we capture repeat zero-result
            local searches so specialists see exactly where customers need them.
          </p>
        </Card>

        <Card className="space-y-3">
          <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">3-Point KYC Audits</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Zero anonymous accounts. Every verified provider submits trade licenses and government
            photo IDs audited by platform administrators.
          </p>
        </Card>

        <Card className="space-y-3">
          <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Users className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Zero Fake Reviews</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Customer ratings are published strictly from confirmed completed service requests,
            protecting both homeowners and reputable contractors.
          </p>
        </Card>
      </div>

      <Card className="p-8 space-y-4 bg-slate-50 border-slate-200">
        <h2 className="text-xl font-bold text-slate-900">Our Hyperlocal Mission</h2>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          In almost every locality, residents repeatedly search for high-skill trades—EV charger
          installers, certified heat pump technicians, emergency plumbers, elder accessibility
          modifications—and hit dead-ends with out-of-area contractors or unanswered calls.
        </p>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          {platformName} operates on a transparent, deterministic marketplace model: residents rally
          neighbourhood demand by upvoting gaps, and qualified providers receive pre-screened local
          requests with transparent subscription and completed-job commission accounting.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Button variant="primary" onClick={() => onNavigate('/gaps')}>
            Explore Demand Gaps
          </Button>
          <Button variant="outline" onClick={() => onNavigate('/register')}>
            Join as a Provider
          </Button>
        </div>
      </Card>
    </div>
  );
};

// --- FAQS PAGE ---
export const FaqsPage: React.FC<InfoPageProps> = ({ onNavigate }) => {
  const sections = [
    {
      category: 'For Residents & Service Seekers',
      items: [
        {
          q: 'Is it free to search and report local demand gaps?',
          a: 'Yes. Residents and businesses can search verified providers, report missing local services, and upvote existing demand gaps completely free.'
        },
        {
          q: 'What happens when I upvote a Demand Gap?',
          a: 'Upvoting adds the gap to your watchlist and immediately increments its local Demand Score. When an audited provider activates coverage in that locality, you automatically receive an email alert and in-app notice.'
        },
        {
          q: 'How are quotes requested and accepted?',
          a: 'Submit a service request directly through a verified provider’s profile. The provider reviews your scope and issues a quote. Once you accept, scheduling is confirmed.'
        },
        {
          q: 'When do I review a service provider?',
          a: 'After the provider marks a job completed, you confirm completion in your dashboard and submit a 1 to 5 star rating with verified feedback.'
        }
      ]
    },
    {
      category: 'For Service Providers',
      items: [
        {
          q: 'What documents are required to get verified?',
          a: 'Providers must upload a valid government-issued photo ID, proof of local service address, and applicable trade licenses or certifications for their listed categories.'
        },
        {
          q: 'How does the completed-job commission work?',
          a: 'Commission is deterministically calculated on the final verified value of completed jobs. Invoices are generated automatically in your dashboard and must be settled within 7 days.'
        },
        {
          q: 'How many localities can I cover?',
          a: 'Coverage limits depend on your active plan tier: Starter (1 locality), Growth (up to 3 localities), or Pro (up to 10 localities).'
        }
      ]
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center space-y-3">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Frequently Asked Questions
        </h1>
        <p className="text-base text-slate-600">
          Everything you need to know about demand intelligence, provider verification, and transparent job settlement.
        </p>
      </div>

      <div className="space-y-8">
        {sections.map((sec) => (
          <div key={sec.category} className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900 border-b border-slate-200 pb-2">
              {sec.category}
            </h2>
            <div className="space-y-3">
              {sec.items.map((item, idx) => (
                <Card key={idx} className="space-y-2">
                  <h3 className="text-base font-bold text-slate-900 flex items-start gap-2">
                    <HelpCircle className="h-4 w-4 text-blue-600 shrink-0 mt-1" />
                    <span>{item.q}</span>
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed pl-6">{item.a}</p>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Card className="text-center p-8 bg-blue-50/50 border-blue-200 space-y-3">
        <h3 className="text-lg font-bold text-slate-900">Still have questions?</h3>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Our support team responds promptly to all customer and provider inquiries.
        </p>
        <Button variant="primary" onClick={() => onNavigate('/support')}>
          Contact Support
        </Button>
      </Card>
    </div>
  );
};

// --- SUPPORT / CONTACT PAGE ---
export const SupportPage: React.FC<InfoPageProps> = ({ bootstrap, onToast }) => {
  const { user } = useAuth();
  const [email, setEmail] = useState(user?.Email || '');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<TicketCategory>('General');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ticketSubmitted, setTicketSubmitted] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !subject.trim() || !message.trim()) {
      onToast('error', 'Please fill in all required fields.');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await api.createSupportTicket({
        email: email.trim(),
        subject: subject.trim(),
        category,
        message: message.trim()
      });
      setTicketSubmitted(res.Ticket_ID);
      setSubject('');
      setMessage('');
      onToast('success', `Support ticket ${res.Ticket_ID} logged successfully.`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to submit support ticket.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const supportEmail = bootstrap?.settings.SUPPORT_EMAIL;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center space-y-3">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Help &amp; Customer Support
        </h1>
        <p className="text-base text-slate-600 max-w-xl mx-auto">
          Need assistance with verification, job disputes, or local service gap intelligence? Submit a ticket below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7">
          <Card className="space-y-5">
            <h2 className="text-lg font-bold text-slate-900">Submit a Support Request</h2>

            {ticketSubmitted && (
              <AlertBanner
                variant="success"
                title="Ticket Received"
                message={`Your support ticket (${ticketSubmitted}) was recorded in our Google Sheets helpdesk. Our administrators review open tickets daily.`}
                onDismiss={() => setTicketSubmitted(null)}
              />
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Your Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as TicketCategory)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
                  >
                    <option value="General">General Inquiry</option>
                    <option value="Dispute">Job Dispute</option>
                    <option value="Verification">Provider Verification</option>
                    <option value="Billing">Billing / Commission</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Brief summary..."
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Message Details *
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your issue, job reference ID, or question..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <Button type="submit" variant="primary" isLoading={isSubmitting} className="w-full">
                <Send className="h-4 w-4" />
                Submit Support Ticket
              </Button>
            </form>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <Card className="space-y-4">
            <h3 className="text-base font-bold text-slate-900">Direct Contact</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every inquiry is tracked directly in our authoritative Google Sheets backend and
              notifies platform operators via Gmail.
            </p>
            {supportEmail && (
              <div className="flex items-center gap-2 text-sm text-slate-800">
                <Mail className="h-4 w-4 text-blue-600 shrink-0" />
                <a href={`mailto:${supportEmail}`} className="hover:underline font-medium">
                  {supportEmail}
                </a>
              </div>
            )}
            <div className="p-3 bg-slate-50 rounded-lg text-xs text-slate-500 space-y-1">
              <p className="font-semibold text-slate-700">Support Hours:</p>
              <p>Monday &ndash; Friday: 9:00 AM &ndash; 6:00 PM</p>
              <p>Critical verification &amp; dispute escalations: Daily 24h</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

// --- TERMS & CONDITIONS PAGE ---
export const TermsPage: React.FC<InfoPageProps> = ({ bootstrap }) => {
  const platformName = bootstrap?.settings.PLATFORM_NAME || 'Local Demand Gap Finder';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900">Terms &amp; Conditions</h1>
        <p className="text-xs text-slate-500">Last updated: {new Date().toISOString().substring(0, 10)}</p>
      </div>

      <Card className="p-6 sm:p-8 space-y-6 text-sm text-slate-700 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">1. Acceptance of Terms</h2>
          <p>
            By accessing or using {platformName}, you agree to comply with and be bound by these
            Terms and Conditions. If you disagree with any part of these terms, you must discontinue
            use of the platform.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">2. Hyperlocal Marketplace Scope</h2>
          <p>
            {platformName} operates as a demand discovery and verified provider directory. We connect
            local residents seeking specialized services with independent, verified service
            providers. We are not an employer, contractor, or direct guarantor of the hands-on trade
            labour performed on customer premises.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">3. Provider Subscriptions &amp; Completed-Job Commission</h2>
          <p>
            Providers agree to pay recurring subscription membership fees according to their
            selected plan tier. In addition, providers agree to pay the transparent completed-job
            commission calculated deterministically upon verified customer job confirmation.
            Commission invoices are issued with a 7-day payment window. Failure to remit commission
            may result in account suspension and lead dispatch pause.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">4. Verification &amp; KYC Standards</h2>
          <p>
            Providers must provide authentic, unexpired identification and applicable trade
            licenses. Platform operators reserve the right to revoke verified badges or suspend
            accounts if documentation is found to be inaccurate, expired, or non-compliant.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">5. Genuine Reviews &amp; Dispute Policy</h2>
          <p>
            Customer ratings and reviews must reflect genuine completed service requests. Either
            party may raise a job dispute through the platform if quote terms or completion scope
            are contested, triggering human administrator review.
          </p>
        </section>
      </Card>
    </div>
  );
};

// --- PRIVACY POLICY PAGE ---
export const PrivacyPage: React.FC<InfoPageProps> = ({ bootstrap }) => {
  const platformName = bootstrap?.settings.PLATFORM_NAME || 'Local Demand Gap Finder';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900">Privacy Policy</h1>
        <p className="text-xs text-slate-500">Last updated: {new Date().toISOString().substring(0, 10)}</p>
      </div>

      <Card className="p-6 sm:p-8 space-y-6 text-sm text-slate-700 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">1. Information We Collect</h2>
          <p>
            We collect personal information necessary to connect service seekers with local
            specialists, including: names, contact email addresses, optional telephone numbers,
            locality/postal codes, and service scope descriptions. For providers, we collect
            business entity names, trade credentials, and verification identification.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">2. Secure Google Drive Vault Storage</h2>
          <p>
            Provider KYC documents (licenses, identity proofs) and invoice receipts are stored in
            private Google Drive folders accessible exclusively to authorized platform
            administrators. These files are never indexed, shared publicly, or embedded in public
            directory views.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">3. Artificial Intelligence &amp; Data Guardrails</h2>
          <p>
            When utilizing Google Gemini for demand gap clustering or scope clarification,
            aggregated service titles and generic descriptions are processed strictly without
            personal identification (no customer names, passwords, phone numbers, or government IDs
            are transmitted to AI models).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">4. Passwords &amp; Authentication</h2>
          <p>
            Passwords are encrypted server-side using salted, iterated cryptographic SHA-256 hashes.
            Raw passwords are never stored in plain text or exposed to frontend code.
          </p>
        </section>
      </Card>
    </div>
  );
};
