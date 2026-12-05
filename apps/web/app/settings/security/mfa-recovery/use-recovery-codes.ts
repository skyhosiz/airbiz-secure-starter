import { useEffect, useState, useSyncExternalStore } from 'react';
import { fetchRecoveryCodeStatus, generateRecoveryCodes } from './api';

type RecoveryCodesStatus = 'idle' | 'loading' | 'generating';

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function useRecoveryCodes() {
  const [status, setStatus] = useState<RecoveryCodesStatus>('loading');
  const [unusedCount, setUnusedCount] = useState<number | null>(null);
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const isHydrated = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);

  useEffect(() => {
    if (!isHydrated) return;

    let isActive = true;

    async function loadStatus() {
      try {
        const payload = await fetchRecoveryCodeStatus();
        if (isActive) {
          setUnusedCount(payload.unusedCount);
        }
      } catch (statusError) {
        if (isActive) {
          setUnusedCount(null);
          setError(statusError instanceof Error ? statusError.message : 'Recovery code status could not be loaded.');
        }
      } finally {
        if (isActive) setStatus('idle');
      }
    }

    void loadStatus();
    return () => { isActive = false; };
  }, [isHydrated]);

  async function handleGenerate() {
    setStatus('generating');
    setError(null);
    setRecoveryCodes([]);

    try {
      const payload = await generateRecoveryCodes();
      setRecoveryCodes(payload.recoveryCodes);
      setUnusedCount(payload.unusedCount);
    } catch (generateError) {
      setError(generateError instanceof Error ? generateError.message : 'Recovery codes could not be generated.');
    } finally {
      setStatus('idle');
    }
  }

  function clearDisplayedCodes() {
    setRecoveryCodes([]);
  }

  return { status, unusedCount, recoveryCodes, error, isHydrated, handleGenerate, clearDisplayedCodes };
}
