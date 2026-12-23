import React from 'react';
import type { LocalSavedAddress } from './types';
import { SavedAddressCard } from './SavedAddressCard';

interface AddressSelectionProps {
  addresses: LocalSavedAddress[];
  activeAddressKey: string | null;
  onSelect: (addr: LocalSavedAddress) => void;
  onEdit: (addr: LocalSavedAddress) => void;
  onDelete: (addr: LocalSavedAddress) => void;
}

export function AddressSelection({
  addresses,
  activeAddressKey,
  onSelect,
  onEdit,
  onDelete,
}: AddressSelectionProps) {
  if (addresses.length === 0) return null;

  return (
    <div role="radiogroup" aria-label="Saved delivery addresses" className="space-y-2.5">
      {addresses.map((addr) => (
        <SavedAddressCard
          key={addr.localKey}
          address={addr}
          isSelected={activeAddressKey === addr.localKey}
          onSelect={() => onSelect(addr)}
          onEdit={() => onEdit(addr)}
          onDelete={
            addr.source === 'db' || addr.source === 'local'
              ? () => onDelete(addr)
              : undefined
          }
        />
      ))}
    </div>
  );
}
