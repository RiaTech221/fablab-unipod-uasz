import React, { useEffect, useState } from 'react';
import { apiRequest, formatFcfa } from '../api/client';
import { useApp } from '../context/AppContext';

export interface CheckoutSession {
  client_reference: string;
  provider: 'WAVE' | 'ORANGE_MONEY' | string;
  mode: 'LIVE' | 'SANDBOX' | 'FREE' | string;
  status: string;
  amount: number;
  currency: string;
  item_type: 'COURSE' | 'DESIGN' | string;
  item_id: number;
  item_title: string;
  launch_url?: string | null;
}

interface PaymentCheckoutModalProps {
  session: CheckoutSession | null;
  onClose: () => void;
  onCompleted: () => Promise<void> | void;
}

export const PaymentCheckoutModal: React.FC<PaymentCheckoutModalProps> = ({
  session,
  onClose,
  onCompleted,
}) => {
  const { showToast } = useApp();
  const [phone, setPhone] = useState('77 ');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!session) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [session]);

  if (!session) return null;

  const isWave = session.provider === 'WAVE';

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await apiRequest<{ message?: string }>(
        `/api/payments/sandbox/${session.client_reference}/confirm`,
        { method: 'POST' }
      );
      showToast(res.message || 'Paiement confirmé !');
      await onCompleted();
      onClose();
    } catch (err: any) {
      showToast(err.message || 'Échec de la confirmation', 'err');
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    try {
      await apiRequest(`/api/payments/sessions/${session.client_reference}/cancel`, {
        method: 'POST',
      });
    } catch {
      // ignore cancel errors
    }
    onClose();
  };

  return (
    <div className="pay-modal-backdrop" role="dialog" aria-modal="true">
      <div className={`pay-modal-card fade-up ${isWave ? 'is-wave' : 'is-om'}`}>
        <div className="pay-modal-head">
          <div className="pay-provider-pill">
            <span className="pay-provider-dot" />
            <strong>{isWave ? 'Wave Sénégal' : 'Orange Money Sénégal'}</strong>
          </div>
          <span className="pay-mode-tag">Sandbox</span>
        </div>

        <div className="pay-modal-summary">
          <small>{session.item_title}</small>
          <div className="pay-modal-amount">{formatFcfa(session.amount)}</div>
          <span className="pay-modal-ref">Réf. {session.client_reference}</span>
        </div>

        <form onSubmit={handleConfirm} className="pay-modal-body">
          {isWave ? (
            <div className="wave-qr-box">
              <svg viewBox="0 0 120 120" width="124" height="124" aria-hidden="true">
                <rect width="120" height="120" rx="12" fill="#ffffff" />
                <rect x="12" y="12" width="28" height="28" rx="4" fill="#063320" />
                <rect x="18" y="18" width="16" height="16" rx="2" fill="#ffffff" />
                <rect x="22" y="22" width="8" height="8" fill="#063320" />
                <rect x="80" y="12" width="28" height="28" rx="4" fill="#063320" />
                <rect x="86" y="18" width="16" height="16" rx="2" fill="#ffffff" />
                <rect x="90" y="22" width="8" height="8" fill="#063320" />
                <rect x="12" y="80" width="28" height="28" rx="4" fill="#063320" />
                <rect x="18" y="86" width="16" height="16" rx="2" fill="#ffffff" />
                <rect x="22" y="90" width="8" height="8" fill="#063320" />
                <rect x="48" y="16" width="8" height="8" fill="#1da1f2" />
                <rect x="62" y="20" width="10" height="10" fill="#063320" />
                <rect x="48" y="48" width="24" height="24" rx="6" fill="#1da1f2" />
                <circle cx="60" cy="60" r="6" fill="#ffffff" />
                <rect x="16" y="52" width="14" height="8" fill="#063320" />
                <rect x="84" y="52" width="20" height="8" fill="#063320" />
                <rect x="52" y="84" width="10" height="18" fill="#063320" />
                <rect x="70" y="84" width="14" height="10" fill="#1da1f2" />
                <rect x="88" y="88" width="16" height="16" fill="#063320" />
              </svg>
              <p>Session Wave prête · Bascule automatique en Live dès ajout de WAVE_API_KEY</p>
            </div>
          ) : (
            <div className="om-phone-box">
              <label>
                Numéro Orange Money (Sénégal)
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="77 000 00 00"
                />
              </label>
              <p>Session Orange Money prête · Bascule automatique en Live dès ajout des clés OM</p>
            </div>
          )}

          <div className="pay-modal-actions">
            <button type="button" className="btn btn-outline" onClick={handleCancel} disabled={busy}>
              Annuler
            </button>
            <button type="submit" className="btn btn-violet" disabled={busy}>
              {busy ? 'Validation...' : `Confirmer · ${formatFcfa(session.amount)}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
