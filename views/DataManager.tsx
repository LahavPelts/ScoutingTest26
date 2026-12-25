// Author: Lahav Pelts
import React, { useRef, useState } from 'react';
import {
  Alert, Box, Button, Container, IconButton, List, ListItem, ListItemText, Paper, Stack, Typography
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import DownloadIcon from '@mui/icons-material/Download';
import UploadIcon from '@mui/icons-material/Upload';
import { clearEntries, deleteEntry, describeImport, exportEntries, getEntries, importEntries } from '../services/storageService';

const plural = (n: number) => `${n} ${n === 1 ? 'match' : 'matches'}`;

/** Move matches between phones: scouts export, and whoever runs the dashboard imports all the files. */
export const DataManager: React.FC = () => {
  const [entries, setEntries] = useState(getEntries);
  const [result, setResult] = useState<{ text: string; ok: boolean } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const newestFirst = [...entries].sort((a, b) => b.timestamp - a.timestamp);

  const importFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files ?? [])];
    event.target.value = '';
    const lines: string[] = [];
    let ok = true;
    for (const file of files) {
      try {
        lines.push(`${file.name}: ${describeImport(importEntries(await file.text()))}`);
      } catch (error) {
        ok = false;
        lines.push(`${file.name}: ${(error as Error).message}`);
      }
    }
    setEntries(getEntries());
    if (lines.length) setResult({ text: lines.join('\n'), ok });
  };

  const remove = (id: string, label: string) => {
    if (!window.confirm(`Delete ${label}?`)) return;
    deleteEntry(id);
    setEntries(getEntries());
  };

  const removeAll = () => {
    if (!window.confirm(`Delete all ${plural(entries.length)} from this device? Export them first if you need them.`)) return;
    clearEntries();
    setEntries([]);
    setResult(null);
  };

  return (
    <Container maxWidth="sm" sx={{ py: 3 }}>
      <Typography variant="h6" color="primary" fontWeight="bold">
        {entries.length ? `${plural(entries.length)} on this device` : 'No matches on this device yet'}
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Export a file from each scout's phone, then import all of them on the device that runs the dashboard.
        Importing only adds matches, so importing a file twice is fine.
      </Typography>

      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        <Button variant="contained" startIcon={<DownloadIcon />} disabled={!entries.length} onClick={exportEntries}>Export</Button>
        <Button variant="outlined" startIcon={<UploadIcon />} onClick={() => fileInput.current?.click()}>Import</Button>
        <input ref={fileInput} type="file" accept=".json,application/json" multiple hidden onChange={importFiles} />
      </Stack>
      {result && <Alert severity={result.ok ? 'success' : 'error'} sx={{ mb: 2, whiteSpace: 'pre-line' }}>{result.text}</Alert>}

      {entries.length > 0 && (
        <>
          <Paper variant="outlined" sx={{ maxHeight: '50vh', overflow: 'auto' }}>
            <List dense>
              {newestFirst.map((entry) => {
                const label = `match ${entry.matchNumber || '?'}, team ${entry.teamNumber}`;
                return (
                  <ListItem
                    key={entry.id}
                    secondaryAction={
                      <IconButton edge="end" aria-label={`Delete ${label}`} onClick={() => remove(entry.id, label)}><DeleteIcon /></IconButton>
                    }
                  >
                    <ListItemText
                      primary={`Match ${entry.matchNumber || '?'}, team ${entry.teamNumber}`}
                      secondary={`${entry.alliance}, ${new Date(entry.timestamp).toLocaleString()}`}
                    />
                  </ListItem>
                );
              })}
            </List>
          </Paper>
          <Button color="error" sx={{ mt: 2 }} onClick={removeAll}>Delete all matches</Button>
        </>
      )}
    </Container>
  );
};
