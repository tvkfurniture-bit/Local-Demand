import React, { useState } from 'react';
import { Check, Copy, MessageCircle, Share2 } from 'lucide-react';
import { Button } from '../ui/CommonUI';

interface ShareButtonsProps {
  title: string;
  text: string;
  hashRoute: string;
  referralCode?: string;
  compact?: boolean;
}

export function buildShareUrl(hashRoute: string, referralCode?: string): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  const cleanRoute = hashRoute.startsWith('/') ? hashRoute : `/${hashRoute}`;
  if (!referralCode) {
    return `${base}#${cleanRoute}`;
  }
  const sep = cleanRoute.includes('?') ? '&' : '?';
  return `${base}#${cleanRoute}${sep}ref=${encodeURIComponent(referralCode)}`;
}

export const ShareButtons: React.FC<ShareButtonsProps> = ({
  title,
  text,
  hashRoute,
  referralCode,
  compact = false
}) => {
  const [copied, setCopied] = useState(false);
  const shareUrl = buildShareUrl(hashRoute, referralCode);
  const fullMessage = `${title} — ${text} ${shareUrl}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted clipboard contexts
      window.prompt('Copy this share link:', shareUrl);
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(fullMessage)}`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(`${title}: ${text}`)}&url=${encodeURIComponent(shareUrl)}`;
  const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {!compact && (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 mr-1">
          <Share2 className="h-3.5 w-3.5" />
          Share:
        </span>
      )}

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors"
      >
        <MessageCircle className="h-3.5 w-3.5" />
        WhatsApp
      </a>

      <a
        href={xUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 transition-colors"
      >
        X
      </a>

      <a
        href={linkedInUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors"
      >
        LinkedIn
      </a>

      <Button variant="outline" size="sm" onClick={handleCopy}>
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-600" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            <span>Copy Link</span>
          </>
        )}
      </Button>
    </div>
  );
};
