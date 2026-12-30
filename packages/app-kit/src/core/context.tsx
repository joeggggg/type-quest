import React from 'react';
import { AppKitContext } from './registry';
import type { ResolvedAppKit } from './types';

export interface AppKitProviderProps {
  kit: ResolvedAppKit;
  children: React.ReactNode;
}

export const AppKitProvider: React.FC<AppKitProviderProps> = ({ kit, children }) => {
  return <AppKitContext.Provider value={kit}>{children}</AppKitContext.Provider>;
};
