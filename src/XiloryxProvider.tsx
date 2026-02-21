import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
} from 'react';
import { XiloryxClient } from './client';
import type { XiloryxOptions } from './types';

export interface XiloryxContextValue {
  client: XiloryxClient;
}

export const XiloryxContext = createContext<XiloryxContextValue | null>(null);

export interface XiloryxProviderProps {
  /** Your project's public key (xlx_pub_...). */
  publicKey: string;
  options?: XiloryxOptions;
  children: React.ReactNode;
}

export function XiloryxProvider({
  publicKey,
  options = {},
  children,
}: XiloryxProviderProps): React.ReactElement {
  const client = useMemo(
    () => new XiloryxClient(publicKey, options),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [publicKey, options?.endpoint, options?.environment, options?.release],
  );

  // Capture uncaught errors via window.onerror
  useEffect(() => {
    if (options.captureGlobalErrors === false) return;

    const handler = (
      event: ErrorEvent,
    ) => {
      client.captureFromWindowError(
        event.message,
        event.filename,
        event.lineno,
        event.colno,
        event.error,
      );
    };

    window.addEventListener('error', handler);
    return () => window.removeEventListener('error', handler);
  }, [client, options.captureGlobalErrors]);

  // Capture unhandled promise rejections
  useEffect(() => {
    if (options.captureUnhandledRejections === false) return;

    const handler = (event: PromiseRejectionEvent) => {
      client.captureFromRejection(event.reason);
    };

    window.addEventListener('unhandledrejection', handler);
    return () => window.removeEventListener('unhandledrejection', handler);
  }, [client, options.captureUnhandledRejections]);

  const value = useMemo(() => ({ client }), [client]);

  return (
    <XiloryxContext.Provider value={value}>
      {children}
    </XiloryxContext.Provider>
  );
}

/** Access the Xiloryx client for manual error capture. */
export function useXiloryx(): { captureError: (error: unknown, extra?: Record<string, unknown>) => void } {
  const ctx = useContext(XiloryxContext);
  if (!ctx) {
    throw new Error('useXiloryx must be used inside <XiloryxProvider>');
  }
  return {
    captureError: (error, extra) => ctx.client.captureError(error, extra),
  };
}
