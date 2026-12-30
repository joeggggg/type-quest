import React from 'react';
import { Button } from '../../ui/components/Button';
import { Card } from '../../ui/components/Card';

export interface PrivacyInfoModalProps {
  open: boolean;
  title: string;
  closeLabel?: string;
  onClose: () => void;
  children: React.ReactNode;
}

export const PrivacyInfoModal: React.FC<PrivacyInfoModalProps> = ({
  open,
  title,
  closeLabel = 'Close Panel',
  onClose,
  children,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-lg max-h-[85vh] overflow-y-auto">
        <h3 className="text-2xl font-black text-[var(--color-text-primary)] mb-4">{title}</h3>
        <div className="text-left text-sm font-bold text-[var(--color-text-secondary)] space-y-4 mb-6">
          {children}
        </div>
        <Button className="w-full" onClick={onClose}>
          {closeLabel}
        </Button>
      </Card>
    </div>
  );
};
