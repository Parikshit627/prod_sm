import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  Link2,
  Loader2,
  MessageCircle,
  MessageSquare,
} from 'lucide-react';
import { toast } from 'sonner';
import { miscLiveVerificationService } from '../services/misc-live-verification-service';
import { normalizeMobileForWhatsApp } from './config';

interface LiveSessionLauncherProps {
  cattleIntimationGenId: number;
  claimType?: string;
  companyGenId: string;
  referenceNo: string;
  insuredMobile?: string | null;
  claimNo?: string | null;
  onCreated: () => void;
}

interface CreatedSession {
  cattleLiveSessionId: number;
  inviteUrl: string;
  expiresAt?: string;
  expiryHours: number;
}

const EXPIRY_OPTIONS = [
  { hours: 1, label: '1 hour' },
  { hours: 6, label: '6 hours' },
  { hours: 24, label: '24 hours' },
  { hours: 72, label: '72 hours' },
];

export function LiveSessionLauncher({
  cattleIntimationGenId,
  claimType,
  companyGenId,
  referenceNo,
  insuredMobile,
  claimNo,
  onCreated,
}: LiveSessionLauncherProps) {
  const [expiryHours, setExpiryHours] = useState(24);
  const [generating, setGenerating] = useState(false);
  const [created, setCreated] = useState<CreatedSession | null>(null);

  const userSurveyorLoginId = localStorage.getItem('userName') || '';
  const whatsappNumber = useMemo(
    () => normalizeMobileForWhatsApp(insuredMobile),
    [insuredMobile],
  );

  const shareMessage = useMemo(() => {
    if (!created) return '';
    return (
      `Namaste, please join the live verification for claim ${claimNo || referenceNo} ` +
      `using this secure link: ${created.inviteUrl}. Keep your camera and microphone on during the call.`
    );
  }, [claimNo, created, referenceNo]);

  const logShare = (channel: string) => {
    if (!created) return;
    miscLiveVerificationService
      .postEvent(created.cattleLiveSessionId, {
        companyGenId,
        userSurveyorLoginId,
        eventType: 'LINK_SHARED',
        details: JSON.stringify({ channel }),
      })
      .catch(() => undefined);
  };

  const generate = async () => {
    if (!referenceNo || !companyGenId || !cattleIntimationGenId) {
      toast.error('Claim details are not available');
      return;
    }
    if (referenceNo.split('/').length < 3) {
      toast.error('Claim reference number is not compatible with file storage');
      return;
    }

    setGenerating(true);
    try {
      const response = await miscLiveVerificationService.createSession({
        cattleIntimationGenId,
        claimType: (claimType || 'CATTLE').toUpperCase(),
        companyGenId,
        userSurveyorLoginId,
        expiryHours,
      });

      if (response.httpStatus !== 'OK' || !response.data?.inviteUrl) {
        toast.error(response.message || 'Unable to create the live link');
        return;
      }

      setCreated({
        cattleLiveSessionId: response.data.cattleLiveSessionId,
        inviteUrl: response.data.inviteUrl,
        expiresAt: response.data.expiresAt,
        expiryHours: response.data.expiryHours,
      });
      toast.success('Live verification link created');
      onCreated();
    } catch (error) {
      console.error('[LiveSessionLauncher] Unable to create live session', error);
      toast.error('Unable to create the live link');
    } finally {
      setGenerating(false);
    }
  };

  const openWhatsApp = () => {
    if (!created) return;
    const base = whatsappNumber ? `https://wa.me/${whatsappNumber}` : 'https://wa.me/';
    window.open(`${base}?text=${encodeURIComponent(shareMessage)}`, '_blank', 'noopener,noreferrer');
    logShare('WHATSAPP');
  };

  const openSms = () => {
    if (!created) return;
    const target = whatsappNumber ? `+${whatsappNumber}` : '';
    window.location.href = `sms:${target}?body=${encodeURIComponent(shareMessage)}`;
    logShare('SMS');
  };

  const copyLink = async () => {
    if (!created) return;
    try {
      await navigator.clipboard.writeText(created.inviteUrl);
      toast.success('Link copied');
      logShare('COPY');
    } catch {
      toast.error('Unable to copy the link');
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center gap-2">
        <Link2 className="h-4 w-4 text-blue-600" />
        <h3 className="text-sm font-semibold text-slate-800">Generate live verification link</h3>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex-1 text-xs font-medium text-slate-600">
          Link validity
          <select
            value={expiryHours}
            onChange={(event) => setExpiryHours(Number(event.target.value))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800"
            disabled={generating}
          >
            {EXPIRY_OPTIONS.map((option) => (
              <option key={option.hours} value={option.hours}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <button
          onClick={generate}
          disabled={generating}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:bg-slate-300"
        >
          {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
          {created ? 'Regenerate link' : 'Generate link'}
        </button>
      </div>

      {created && (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" /> Link ready to share
          </div>
          <p className="mb-2 break-all rounded bg-white/70 p-2 text-xs text-slate-700">
            {created.inviteUrl}
          </p>
          {created.expiresAt && (
            <p className="mb-2 flex items-center gap-1 text-xs text-emerald-700">
              <Clock className="h-3 w-3" /> Expires {new Date(created.expiresAt).toLocaleString()}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={openWhatsApp}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
            >
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
            </button>
            <button
              onClick={openSms}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-700 px-3 py-1.5 text-xs font-semibold text-white"
            >
              <MessageSquare className="h-3.5 w-3.5" /> SMS
            </button>
            <button
              onClick={copyLink}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
            >
              <Copy className="h-3.5 w-3.5" /> Copy
            </button>
          </div>
          <p className="mt-2 text-[11px] text-emerald-700">
            The secure link is shown only once. Generating a new link revokes the previous one.
          </p>
        </div>
      )}
    </div>
  );
}
