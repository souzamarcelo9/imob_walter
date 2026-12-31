import { createContext, useCallback, useContext, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';

const Ctx = createContext(() => {});
export const useNotice = () => useContext(Ctx);

export function NoticeProvider({ children }) {
  const [n, setN] = useState({ open: false, text: '', severity: 'success' });
  const notify = useCallback((text, severity = 'success') => setN({ open: true, text, severity }), []);
  const close = (_, why) => { if (why !== 'clickaway') setN((x) => ({ ...x, open: false })); };
  return (
    <Ctx.Provider value={notify}>
      {children}
      <Snackbar open={n.open} autoHideDuration={5000} onClose={close} anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}>
        <Alert severity={n.severity} variant="filled" onClose={close}>{n.text}</Alert>
      </Snackbar>
    </Ctx.Provider>
  );
}
