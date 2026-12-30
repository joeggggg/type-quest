import React, { useState } from 'react';
import { Button } from '../../ui/components/Button';
import { Card } from '../../ui/components/Card';
import type { AdultGateLabels } from '../types';

export interface AdultGateModalProps {
  open: boolean;
  expectedAnswer: string;
  inputType?: 'number' | 'text';
  maxLength?: number;
  labels?: AdultGateLabels;
  onSuccess: () => void;
  onCancel: () => void;
}

export const AdultGateModal: React.FC<AdultGateModalProps> = ({
  open,
  expectedAnswer,
  inputType = 'number',
  maxLength = 4,
  labels,
  onSuccess,
  onCancel,
}) => {
  const [input, setInput] = useState('');
  const [hasError, setHasError] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() === expectedAnswer) {
      setInput('');
      setHasError(false);
      onSuccess();
    } else {
      setHasError(true);
      setInput('');
    }
  };

  const handleCancel = () => {
    setInput('');
    setHasError(false);
    onCancel();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md">
        <h3 className="text-2xl font-black text-[var(--color-text-primary)] mb-4">
          {labels?.title ?? 'Grown-ups Only 🔒'}
        </h3>
        <p className="text-[var(--color-text-secondary)] font-bold mb-4">
          {labels?.challenge ?? `To enter, please type ${expectedAnswer}:`}
        </p>
        <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
          <input
            type={inputType}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setHasError(false);
            }}
            placeholder={labels?.placeholder ?? 'YYYY'}
            maxLength={maxLength}
            className="flex-1 p-3 border-2 border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)] rounded-[12px] text-center font-bold text-lg focus:outline-none focus:border-[var(--color-brand)]"
            autoFocus
          />
          <Button type="submit">{labels?.submit ?? 'Continue'}</Button>
        </form>
        {hasError && (
          <p className="text-red-500 font-bold text-sm mb-4">
            {labels?.error ?? 'Incorrect challenge answer.'}
          </p>
        )}
        <button
          type="button"
          onClick={handleCancel}
          className="text-sm font-bold text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] w-full text-center cursor-pointer"
        >
          {labels?.cancel ?? 'Cancel'}
        </button>
      </Card>
    </div>
  );
};
