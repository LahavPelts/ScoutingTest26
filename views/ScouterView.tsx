import React, { useState } from 'react';
import { Alert, Box, Container, Fab, Chip, Tabs, Tab } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import SaveIcon from '@mui/icons-material/Save';
import { FormGenerator } from '../components/FormGenerator';
import { useScouting } from '../context/ScoutingContext';
import { missingInfo, newId } from '../services/entry';
import { saveEntry } from '../services/storageService';

interface ScouterViewProps {
  onSaved: (message: string) => void;
}

export const ScouterView: React.FC<ScouterViewProps> = ({ onSaved }) => {
  const [tab, setTab] = useState(0);
  const [problem, setProblem] = useState('');
  const { matchData, resetForm } = useScouting();
  
  const sections: ('Match' | 'Auto' | 'Teleop' | 'Endgame')[] = ['Match', 'Auto', 'Teleop', 'Endgame'];

  const isLast = tab === sections.length - 1;

  const handleNext = () => {
    if (!isLast) {
      setTab(tab + 1);
      return;
    }
    const missing = missingInfo(matchData);
    if (missing) {
      setProblem(missing);
      setTab(0);
      return;
    }
    try {
      saveEntry({ ...matchData, id: newId(), timestamp: Date.now() });
    } catch {
      // The form keeps its data, so nothing is lost
      setProblem("This phone's storage is full or blocked. Export and clear old matches in Data Manager, then save again.");
      return;
    }
    onSaved(`Saved match ${matchData.matchNumber}, team ${matchData.teamNumber}`);
    resetForm();
  };

  return (
    <Box sx={{ pb: 10 }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'white', position: 'sticky', top: 0, zIndex: 5 }}>
        <Tabs 
          value={tab} 
          onChange={(_, v) => setTab(v)} 
          variant="scrollable" 
          scrollButtons="auto"
          textColor="primary"
          indicatorColor="primary"
        >
          {sections.map(s => <Tab key={s} label={s} />)}
        </Tabs>
        <Box sx={{ p: 1, display: 'flex', gap: 1, bgcolor: 'action.hover' }}>
          <Chip size="small" label={`Match: ${matchData.matchNumber || '?'}`} variant="outlined" />
          <Chip size="small" label={`Team: ${matchData.teamNumber || '?'}`} color="primary" />
        </Box>
      </Box>

      <Container maxWidth="sm">
        {problem && !(missingInfo(matchData) === '' && problem.startsWith('Enter')) && (
          <Alert severity="error" sx={{ mt: 2 }}>{problem}</Alert>
        )}
        <FormGenerator section={sections[tab]} />
      </Container>

      {/* Circle arrow fab as requested in Page 20 */}
      <Fab 
        color="secondary" 
        onClick={handleNext}
        aria-label={isLast ? 'Save match' : `Go to ${sections[tab + 1]}`}
        sx={{ 
          position: 'fixed', 
          bottom: 24, 
          right: 24,
          boxShadow: 4
        }}
      >
        {isLast ? <SaveIcon /> : <ArrowForwardIcon />}
      </Fab>
    </Box>
  );
};