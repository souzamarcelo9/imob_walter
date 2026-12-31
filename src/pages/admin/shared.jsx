import { useCallback, useEffect, useState } from 'react';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Typography } from '@mui/material';

export function useLoad(fn) {
  const [s, setS] = useState({ data: null, error: false });
  const load = useCallback(async () => {
    try { setS({ data: await fn(), error: false }); } catch (e) { console.error(e); setS({ data: null, error: true }); }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [load]);
  return { ...s, reload: load, setData: (f) => setS((x) => ({ ...x, data: typeof f === 'function' ? f(x.data) : f })) };
}
export const LoadError = ({ retry }) => <Alert severity="error" action={<Button color="inherit" onClick={retry}>Tentar de novo</Button>}>Os dados não carregaram. Verifique a conexão e as regras do Firestore.</Alert>;
export const Head = ({ title, children }) => <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', mb: 3 }}><Typography variant="h2" component="h1">{title}</Typography><Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>{children}</Box></Box>;
export function Confirm({ ask, onClose }) {
  return (
    <Dialog open={Boolean(ask)} onClose={onClose}>
      <DialogTitle>{ask?.title}</DialogTitle>
      <DialogContent><DialogContentText>{ask?.text}</DialogContentText></DialogContent>
      <DialogActions><Button onClick={onClose}>Voltar</Button><Button color="error" variant="contained" onClick={() => { ask.run(); onClose(); }}>{ask?.action}</Button></DialogActions>
    </Dialog>
  );
}
