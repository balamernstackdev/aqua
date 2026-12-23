import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, X } from 'lucide-react';

interface ClearCartConfirmationProps {
  isOpen: boolean;
  itemCount: number;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ClearCartConfirmation({
  isOpen,
  itemCount,
  onCancel,
  onConfirm,
}: ClearCartConfirmationProps) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onCancel]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="clear-cart-dialog-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0B2038]/55 p-4 backdrop-blur-xs"
      onClick={onCancel}
    >
      <div
        className="cart-modal-enter relative w-full max-w-md overflow-hidden rounded-[20px] border border-[#D6E8F5] bg-white p-6 shadow-[0_24px_60px_-16px_rgba(11,32,56,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close confirmation dialog"
          className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-[#0B2038] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-[#DC2626]">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>

        <h2
          id="clear-cart-dialog-title"
          className="mt-4 font-display text-[20px] font-bold text-[#0B2038]"
        >
          Clear your shopping cart?
        </h2>
        <p className="mt-1.5 text-[14px] leading-relaxed text-[#64748B]">
          This will remove all {itemCount} {itemCount === 1 ? 'item' : 'items'} currently in your
          cart. You can always browse the catalogue to add them back later.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-[42px] items-center justify-center rounded-[10px] border border-[#CFE3F2] bg-white px-4 text-[14px] font-semibold text-[#0B2038] transition-colors hover:border-[#007BFF] hover:bg-[#EAF7FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
          >
            Keep Items
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex h-[42px] items-center justify-center rounded-[10px] bg-[#DC2626] px-4 text-[14px] font-semibold text-white shadow-xs transition-colors hover:bg-[#B91C1C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:ring-offset-2"
          >
            Yes, Clear Cart
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
