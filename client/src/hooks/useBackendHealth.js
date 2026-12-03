import { useState, useEffect, useCallback } from 'react';
import { checkBackendHealth } from '../services/api';

/**
 * Custom hook for verifying backend API availability (SRP).
 */
export const useBackendHealth = () => {
  const [backendHealth, setBackendHealth] = useState(null);
  const [isChecking, setIsChecking] = useState(true);

  const verifyBackend = useCallback(async () => {
    setIsChecking(true);
    const health = await checkBackendHealth();
    setBackendHealth(health);
    setIsChecking(false);
  }, []);

  useEffect(() => {
    let active = true;
    checkBackendHealth().then((health) => {
      if (!active) return;
      setBackendHealth(health);
      setIsChecking(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return { backendHealth, isChecking, verifyBackend };
};
