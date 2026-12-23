import React from 'react';
import { Heart, Trash2 } from 'lucide-react';

interface CartItemActionsProps {
  productName: string;
  signedIn: boolean;
  disabled?: boolean;
  onSave: () => void;
  onRemove: () => void;
}

export function CartItemActions({
  productName,
  signedIn,
  disabled = false,
  onSave,
  onRemove,
}: CartItemActionsProps) {
  return (
    <div className="flex items-center gap-3 text-[13px]">
      <button
        type="button"
        disabled={disabled}
        onClick={onSave}
        aria-label={
          signedIn
            ? `Save ${productName} for later`
            : `Sign in to save ${productName} for later`
        }
        title={signedIn ? 'Save to Wishlist' : 'Sign in to save to Wishlist'}
        className="group/save inline-flex items-center gap-1.5 rounded-md py-1 font-medium text-[#334155] transition-colors duration-150 hover:text-[#007BFF] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
      >
        <Heart
          className="h-[15px] w-[15px] transition-transform duration-200 group-hover/save:scale-110"
          strokeWidth={1.9}
          aria-hidden="true"
        />
        <span>Save</span>
      </button>

      <span className="h-3.5 w-px bg-[#D6E8F5]" aria-hidden="true" />

      <button
        type="button"
        disabled={disabled}
        onClick={onRemove}
        aria-label={`Remove ${productName} from cart`}
        className="group/rm inline-flex items-center gap-1.5 rounded-md py-1 font-medium text-[#334155] transition-colors duration-150 hover:text-[#DC2626] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
      >
        <Trash2
          className="h-[15px] w-[15px] transition-transform duration-200 group-hover/rm:scale-105"
          strokeWidth={1.9}
          aria-hidden="true"
        />
        <span>Remove</span>
      </button>
    </div>
  );
}
