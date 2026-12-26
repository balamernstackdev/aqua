import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Heart, Info, X } from 'lucide-react';
import { resolveProductImageUrl } from '@/lib/transparentImageMap';

export type ToastTone = 'cart' | 'wishlist' | 'success' | 'info' | 'error';
export type ToastPlacement = 'bottom-center' | 'bottom-right';

export interface ToastOptions {
  title: string;
  description?: string;
  tone?: ToastTone;
  placement?: ToastPlacement;
  imageUrl?: string;
  imageAlt?: string;
  actionLabel?: string;
  actionTo?: string;
  durationMs?: number;
}

interface ActiveToast extends ToastOptions {
  id: number;
  tone: ToastTone;
  durationMs: number;
}

interface ToastContextValue {
  showToast: (options: ToastOptions) => void;
  dismissToast: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ActiveToast | null>(null);
  const [imgState, setImgState] = useState<{ src: string; failed: boolean; fellBack: boolean }>({
    src: '',
    failed: false,
    fellBack: false,
  });
  const timerRef = useRef<number | null>(null);
  const idRef = useRef(0);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const scheduleDismiss = useCallback(
    (toastId: number, durationMs: number) => {
      clearTimer();
      if (durationMs <= 0) return;
      timerRef.current = window.setTimeout(() => {
        setToast((current) => (current?.id === toastId ? null : current));
        timerRef.current = null;
      }, durationMs);
    },
    [clearTimer]
  );

  const dismissToast = useCallback(() => {
    clearTimer();
    setToast(null);
  }, [clearTimer]);

  const showToast = useCallback(
    ({ durationMs, tone = 'info', ...rest }: ToastOptions) => {
      const nextId = idRef.current + 1;
      idRef.current = nextId;
      const resolvedDuration = durationMs ?? (tone === 'error' ? 4500 : 3500);

      setToast({
        id: nextId,
        tone,
        durationMs: resolvedDuration,
        ...rest,
      });
      setImgState({
        src: rest.imageUrl ? resolveProductImageUrl(rest.imageUrl) : '',
        failed: false,
        fellBack: false,
      });

      scheduleDismiss(nextId, resolvedDuration);
    },
    [scheduleDismiss]
  );

  useEffect(() => clearTimer, [clearTimer]);

  const value = useMemo<ToastContextValue>(
    () => ({ showToast, dismissToast }),
    [showToast, dismissToast]
  );

  const renderInlineStatusIcon = (tone: ToastTone) => {
    switch (tone) {
      case 'cart':
      case 'success':
        return (
          <CheckCircle2
            className="h-5 w-5 shrink-0 text-[#009B1C]"
            aria-hidden="true"
          />
        );
      case 'wishlist':
        return (
          <Heart
            className="h-4 w-4 shrink-0 fill-[#FF4208] text-[#FF4208]"
            aria-hidden="true"
          />
        );
      case 'error':
        return (
          <AlertCircle
            className="h-5 w-5 shrink-0 text-[#FF4208]"
            aria-hidden="true"
          />
        );
      case 'info':
      default:
        return (
          <Info
            className="h-5 w-5 shrink-0 text-[#0369A1]"
            aria-hidden="true"
          />
        );
    }
  };

  const renderLeadingBadge = (tone: ToastTone) => {
    switch (tone) {
      case 'cart':
      case 'success':
        return (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#009B1C]/15 bg-[#ECFDF0] text-[#009B1C] sm:h-12 sm:w-12">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </div>
        );
      case 'wishlist':
        return (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#FF4208]/15 bg-orange-50 text-[#FF4208] sm:h-12 sm:w-12">
            <Heart className="h-5 w-5 fill-[#FF4208]" aria-hidden="true" />
          </div>
        );
      case 'error':
        return (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#FF4208]/15 bg-orange-50 text-[#FF4208] sm:h-12 sm:w-12">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </div>
        );
      case 'info':
      default:
        return (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#0369A1]/15 bg-[#E0F2FE] text-[#0369A1] sm:h-12 sm:w-12">
            <Info className="h-5 w-5" aria-hidden="true" />
          </div>
        );
    }
  };

  const getActionButtonClass = (tone: ToastTone) => {
    if (tone === 'cart' || tone === 'success') {
      return 'bg-[#009B1C] text-white hover:bg-[#007B16] focus-visible:ring-[#009B1C]';
    }
    return 'bg-[#0369A1] text-white hover:bg-[#075985] focus-visible:ring-[#0369A1]';
  };

  return (
    <ToastContext.Provider value={value}>
      {children}

      {toast && (
        <div
          aria-live="polite"
          aria-atomic="true"
          className="pointer-events-none fixed inset-x-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[90] flex justify-center sm:bottom-6"
        >
          <div
            key={toast.id}
            role="status"
            onMouseEnter={clearTimer}
            onMouseLeave={() => scheduleDismiss(toast.id, 1800)}
            className="toast-crackle-enter pointer-events-auto flex w-full max-w-[390px] items-center gap-3 rounded-2xl border border-slate-100 bg-white px-3.5 py-3 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.22)] sm:w-[390px] sm:gap-3.5 sm:px-4"
          >
            {/* Circular Product Thumbnail (reuses already-cached transparent cutout URL for instant display) */}
            {toast.imageUrl && !imgState.failed ? (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#D6E8F5] bg-[#EAF7FF]/70 p-1 sm:h-14 sm:w-14">
                <img
                  src={imgState.src || resolveProductImageUrl(toast.imageUrl)}
                  alt={toast.imageAlt || toast.description || 'Product thumbnail'}
                  loading="eager"
                  decoding="sync"
                  onError={() => {
                    if (!imgState.fellBack && toast.imageUrl && imgState.src !== toast.imageUrl) {
                      setImgState({ src: toast.imageUrl, failed: false, fellBack: true });
                    } else {
                      setImgState((prev) => ({ ...prev, failed: true }));
                    }
                  }}
                  className="h-full w-full object-contain"
                />
              </div>
            ) : (
              renderLeadingBadge(toast.tone)
            )}

            {/* Status Title & Product Name */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                {toast.imageUrl && !imgState.failed && renderInlineStatusIcon(toast.tone)}
                <p className="truncate text-sm font-semibold text-slate-900">{toast.title}</p>
              </div>
              {toast.description && (
                <p className="mt-0.5 truncate text-xs text-slate-500">{toast.description}</p>
              )}
            </div>

            {/* Pill Action Button + Subtle Close */}
            <div className="flex shrink-0 items-center gap-1.5">
              {toast.actionLabel && toast.actionTo && (
                <Link
                  to={toast.actionTo}
                  onClick={dismissToast}
                  className={`inline-flex items-center justify-center whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${getActionButtonClass(
                    toast.tone
                  )}`}
                >
                  {toast.actionLabel}
                </Link>
              )}

              <button
                type="button"
                onClick={dismissToast}
                aria-label="Close notification"
                className="rounded-full p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
