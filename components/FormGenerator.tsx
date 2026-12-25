import React from 'react';
import { Box, Typography, Switch, FormControlLabel, TextField, MenuItem, Stack } from '@mui/material';
import { GAME_CONFIG, FieldConfig } from '../config/gameConfig';
import { useScouting } from '../context/ScoutingContext';
import { getByPath } from '../services/entry';
import { Counter } from './Counter';
import { StarRating } from './StarRating';
import { PositionSelector } from './PositionSelector';

interface FormGeneratorProps {
  section: 'Match' | 'Auto' | 'Teleop' | 'Endgame';
}

export const FormGenerator: React.FC<FormGeneratorProps> = ({ section }) => {
  const { matchData, updateByPath } = useScouting();
  const fields = GAME_CONFIG.filter(f => f.section === section);

  const renderField = (field: FieldConfig) => {
    const val = getByPath(matchData, field.path);

    switch (field.type) {
      case 'number':
        return (
          <Counter key={field.id} label={field.label} value={val || 0} onChange={(v) => updateByPath(field.path, v)} />
        );
      case 'digits':
        return (
          <TextField
            key={field.id}
            label={field.label}
            value={val || ''}
            onChange={(e) => updateByPath(field.path, e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 5))}
            fullWidth
            margin="normal"
            autoComplete="off"
            inputProps={{ inputMode: 'numeric' }}
            sx={{ bgcolor: 'background.paper' }}
          />
        );
      case 'rating':
        return (
          <StarRating key={field.id} label={field.label} value={val || 0} onChange={(v) => updateByPath(field.path, v)} />
        );
      case 'boolean':
        return (
          <FormControlLabel
            key={field.id}
            control={<Switch checked={!!val} onChange={(e) => updateByPath(field.path, e.target.checked)} />}
            label={field.label}
            sx={{ mb: 2, display: 'block' }}
          />
        );
      case 'select':
        return (
          <TextField
            key={field.id}
            select
            label={field.label}
            value={val || ''}
            onChange={(e) => updateByPath(field.path, e.target.value)}
            fullWidth
            margin="normal"
            size="small"
          >
            {field.options?.map(opt => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
          </TextField>
        );
      case 'position':
        return (
          <Box key={field.id} sx={{ mt: 2 }}>
            <Typography variant="caption" color="text.secondary" gutterBottom display="block">
              {field.label}
            </Typography>
            <PositionSelector value={val} onChange={(v) => updateByPath(field.path, v)} />
          </Box>
        );
      case 'text':
        return (
          <TextField
            key={field.id}
            label={field.label}
            value={val || ''}
            onChange={(e) => updateByPath(field.path, e.target.value)}
            multiline
            rows={4}
            fullWidth
            margin="normal"
          />
        );
      default:
        return null;
    }
  };

  return (
    <Box sx={{ py: 2 }}>
      <Typography variant="h6" color="primary" sx={{ mb: 2, borderBottom: '2px solid', borderColor: 'primary.light', pb: 0.5 }}>
        {section}
      </Typography>
      <Stack spacing={1}>
        {fields.map(renderField)}
      </Stack>
    </Box>
  );
};