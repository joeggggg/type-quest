import React, { useState } from 'react';
import { readRawStorage, writeRawStorage } from '../../../core/storage';
import { Button } from '../../ui/components/Button';

export interface StorageNoticeBannerProps {
  storageKey: string;
  message: string;
  actionLabel?: string;
}

export const StorageNoticeBanner: React.FC<StorageNoticeBannerProps> = ({
  storageKey,
  message,
  actionLabel = 'Got it!',
}) => {
  const [visible, setVisible] = useState<boolean>(() => !readRawStorage(storageKey));

  if (!visible) return null;

  const dismiss = () => {
    writeRawStorage(storageKey, 'true');
    setVisible(false);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 bg-indigo-600 text-white z-50 text-center font-bold flex flex-col sm:flex-row items-center justify-center gap-3 shadow-xl">
      <span>{message}</span>
      <Button variant="secondary" onClick={dismiss}>
        {actionLabel}
      </Button>
    </div>
  );
};
