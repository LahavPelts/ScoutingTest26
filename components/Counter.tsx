import React from 'react';
import { Paper, IconButton, Typography, ButtonBase } from '@mui/material';
import RemoveIcon from '@mui/icons-material/Remove';

interface CounterProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
}

export const Counter: React.FC<CounterProps> = ({ label, value, onChange }) => {
  return (
    <Paper 
      elevation={0} 
      variant="outlined"
      sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        p: 0.5, 
        bgcolor: 'background.paper',
        borderColor: 'primary.light',
        borderWidth: 1,
        borderRadius: 2
      }}
    >
      <ButtonBase
        aria-label={`${label}: ${value}. Tap to add one`}
        sx={{ 
          flexGrow: 1, 
          pl: 2, 
          display: 'flex', 
          alignItems: 'center', 
          bgcolor: 'primary.main', 
          borderRadius: 1.5,
          py: 1.25,
          boxShadow: 1,
          touchAction: 'manipulation'
        }}
        onClick={() => onChange(value + 1)}
      >
        <Typography variant="body1" sx={{ color: 'white', fontWeight: 'bold' }}>
          {label}
        </Typography>
        <Typography variant="h6" sx={{ color: 'white', fontWeight: 'bold', ml: 'auto', mr: 2 }}>
          {value}
        </Typography>
      </ButtonBase>

      <IconButton 
        onClick={() => onChange(Math.max(0, value - 1))}
        aria-label={`Take one off ${label}`}
        color="primary"
        sx={{ ml: 1, border: '1px solid', borderColor: 'divider' }}
      >
        <RemoveIcon />
      </IconButton>
    </Paper>
  );
};