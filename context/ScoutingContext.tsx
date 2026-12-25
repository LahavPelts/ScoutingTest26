import React, { createContext, useContext, useState, useCallback } from 'react';
import { ScoutEntry } from '../types';
import { createEntry, setByPath } from '../services/entry';

interface ScoutingContextType {
  matchData: ScoutEntry;
  updateByPath: (path: string, value: unknown) => void;
  resetForm: () => void;
}

const ScoutingContext = createContext<ScoutingContextType | undefined>(undefined);

export const ScoutingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [matchData, setMatchData] = useState<ScoutEntry>(createEntry);

  const updateByPath = useCallback((path: string, value: unknown) => {
    setMatchData((prev) => setByPath(prev, path, value));
  }, []);

  const resetForm = useCallback(() => setMatchData(createEntry()), []);

  return (
    <ScoutingContext.Provider value={{ matchData, updateByPath, resetForm }}>
      {children}
    </ScoutingContext.Provider>
  );
};

export const useScouting = () => {
  const context = useContext(ScoutingContext);
  if (!context) throw new Error('useScouting must be used within a ScoutingProvider');
  return context;
};
