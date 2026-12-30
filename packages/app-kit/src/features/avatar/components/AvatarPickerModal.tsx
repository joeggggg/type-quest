import React, { useState } from 'react';
import { Button } from '../../ui/components/Button';
import { Card } from '../../ui/components/Card';
import { AvatarBubble } from './AvatarBubble';
import { AvatarMixer } from './AvatarMixer';
import type { AvatarItem } from '../types';

export interface AvatarPickerLabels {
  title?: string;
  standardTab?: string;
  mixerTab?: string;
  subtitle?: string;
  saveCustom?: string;
  close?: string;
  attribution?: string;
}

export interface AvatarPickerModalProps {
  open: boolean;
  presets: AvatarItem[];
  selectedAvatarId: string;
  unlockedAvatarIds?: string[];
  allowMixer?: boolean;
  onSelect: (avatarIdOrUrl: string) => void;
  onClose: () => void;
  labels?: AvatarPickerLabels;
}

export const AvatarPickerModal: React.FC<AvatarPickerModalProps> = ({
  open,
  presets,
  selectedAvatarId,
  unlockedAvatarIds = [],
  allowMixer = true,
  onSelect,
  onClose,
  labels,
}) => {
  const [activeTab, setActiveTab] = useState<'standard' | 'mixer'>('standard');

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md p-6 text-center space-y-4">
        <h3 className="text-2xl font-black text-[var(--color-text-primary)]">
          {labels?.title ?? 'Change Avatar'}
        </h3>

        {allowMixer && (
          <div className="flex border-b border-[var(--color-border)] font-black text-sm">
            <button
              type="button"
              className={`flex-1 pb-3 text-center transition-all cursor-pointer ${
                activeTab === 'standard'
                  ? 'border-b-4 border-[var(--color-brand)] text-[var(--color-brand)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
              }`}
              onClick={() => setActiveTab('standard')}
            >
              {labels?.standardTab ?? 'Standard'}
            </button>
            <button
              type="button"
              className={`flex-1 pb-3 text-center transition-all cursor-pointer ${
                activeTab === 'mixer'
                  ? 'border-b-4 border-[var(--color-brand)] text-[var(--color-brand)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
              }`}
              onClick={() => setActiveTab('mixer')}
            >
              {labels?.mixerTab ?? 'Avatar Mixer'}
            </button>
          </div>
        )}

        {activeTab === 'standard' || !allowMixer ? (
          <>
            <p className="text-[var(--color-text-secondary)] font-bold text-xs">
              {labels?.subtitle ?? 'Select an unlocked avatar!'}
            </p>
            <div className="flex flex-wrap justify-center gap-4 py-4 max-h-[35vh] overflow-y-auto">
              {presets.map((av) => {
                const isUnlocked = av.unlocked || unlockedAvatarIds.includes(av.id);
                return (
                  <div key={av.id} className="flex flex-col items-center gap-1">
                    <AvatarBubble
                      avatar={av}
                      selected={selectedAvatarId === av.id}
                      locked={!isUnlocked}
                      onClick={() => {
                        if (isUnlocked) {
                          onSelect(av.id);
                        }
                      }}
                      size="md"
                    />
                    {!isUnlocked && av.levelRequired && (
                      <span className="text-[10px] font-black text-red-500 bg-red-500/10 px-1.5 py-0.5 rounded-full uppercase">
                        LV {av.levelRequired}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <AvatarMixer
            saveLabel={labels?.saveCustom ?? 'Save Custom Mix'}
            onSave={(url) => {
              onSelect(url);
              onClose();
            }}
          />
        )}

        {labels?.attribution && (
          <p className="text-[10px] font-bold text-[var(--color-text-muted)]">
            {labels.attribution}
          </p>
        )}

        <Button className="w-full" onClick={onClose}>
          {labels?.close ?? 'Close'}
        </Button>
      </Card>
    </div>
  );
};
