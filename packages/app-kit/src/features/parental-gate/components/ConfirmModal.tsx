import React from 'react';
import { Button } from '../../ui/components/Button';
import { Card } from '../../ui/components/Card';

export interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className={`w-full max-w-md ${destructive ? 'border-red-300 dark:border-red-500/50' : ''}`}>
        <h3
          className={`text-2xl font-black mb-4 ${
            destructive ? 'text-red-500' : 'text-[var(--color-text-primary)]'
          }`}
        >
          {title}
        </h3>
        <p className="text-[var(--color-text-secondary)] font-bold mb-6">{description}</p>
        <div className="flex gap-4">
          <Button variant="ghost" onClick={onCancel} className="flex-1">
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? 'danger' : 'primary'}
            onClick={onConfirm}
            className="flex-1"
          >
            {confirmLabel}
          </Button>
        </div>
      </Card>
    </div>
  );
};
