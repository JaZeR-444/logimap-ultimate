import { createContext, useContext } from 'react';

export interface MappingContextValue {
  mappingCount: number;
  totalTargets: number;
  lastSavedLabel: string | null;
  onSaveSnapshot?: () => void;
}

export const MappingContext = createContext<MappingContextValue>({
  mappingCount: 0,
  totalTargets: 0,
  lastSavedLabel: null,
});

export function useMappingContext() {
  return useContext(MappingContext);
}
