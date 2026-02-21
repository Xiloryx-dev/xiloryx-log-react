import type { XiloryxOptions, ErrorPayload } from './types';

const DEFAULT_ENDPOINT = 'https://log.xiloryx.fr/api/js-errors';

// Singleton instance created by init()
let _instance: XiloryxClient | null = null;

/**
 * Initialize Xiloryx Log in one line.
 * Sets up global error capture (window.onerror + unhandledrejection) automatically.
 *
 * @example
 * import { init } from 'xiloryx-log-react';
 * init('xlx_pub_...');
 */
export function init(publicKey: string, options: XiloryxOptions = {}): XiloryxClient {
  _instance = new XiloryxClient(publicKey, options);

  if (typeof window !== 'undefined') {
    if (options.captureGlobalErrors !== false) {
      window.addEventListener('error', (event: ErrorEvent) => {
        _instance!.captureFromWindowError(
          event.message,
          event.filename,
          event.lineno,
          event.colno,
          event.error,
        );
      });
    }

    if (options.captureUnhandledRejections !== false) {
      window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
        _instance!.captureFromRejection(event.reason);
      });
    }
  }

  return _instance;
}

/** Returns the client instance created by init(), or null if init() was not called. */
export function getClient(): XiloryxClient | null {
  return _instance;
}

export class XiloryxClient {
  private readonly publicKey: string;
  private readonly endpoint: string;
  private readonly options: XiloryxOptions;

  constructor(publicKey: string, options: XiloryxOptions = {}) {
    this.publicKey = publicKey;
    this.endpoint = options.endpoint ?? DEFAULT_ENDPOINT;
    this.options = options;
  }

  captureError(error: Error | unknown, extra?: Record<string, unknown>): void {
    try {
      const err = error instanceof Error ? error : new Error(String(error));

      let file = '';
      let line: number | null = null;
      let col: number | null = null;
      let stacktrace: string | null = err.stack ?? null;

      // Parse first stack frame to extract file/line/col
      if (err.stack) {
        const match = err.stack.match(/(?:at\s+.*?\(|@)?(https?:\/\/[^\s:)]+):(\d+):(\d+)/);
        if (match) {
          file = match[1];
          line = parseInt(match[2], 10) || null;
          col = parseInt(match[3], 10) || null;
        }
      }

      const context: Record<string, unknown> = {
        url: typeof window !== 'undefined' ? window.location.href : null,
        environment: this.options.environment ?? null,
        release: this.options.release ?? null,
        ...extra,
      };

      let payload: ErrorPayload = {
        message: err.message || 'Unknown error',
        file: file || (typeof window !== 'undefined' ? window.location.href : 'unknown'),
        line,
        col,
        stacktrace,
        context,
      };

      if (this.options.beforeSend) {
        const filtered = this.options.beforeSend(payload);
        if (filtered === null) return;
        payload = filtered;
      }

      this._send(payload);
    } catch {
      // Never throw — error reporting must be silent
    }
  }

  captureFromWindowError(
    message: string,
    source: string | undefined,
    lineno: number | undefined,
    colno: number | undefined,
    error: Error | null | undefined,
  ): void {
    try {
      const context: Record<string, unknown> = {
        url: typeof window !== 'undefined' ? window.location.href : null,
        environment: this.options.environment ?? null,
        release: this.options.release ?? null,
      };

      let payload: ErrorPayload = {
        message: message || 'Unknown error',
        file: source || (typeof window !== 'undefined' ? window.location.href : 'unknown'),
        line: lineno ?? null,
        col: colno ?? null,
        stacktrace: error?.stack ?? null,
        context,
      };

      if (this.options.beforeSend) {
        const filtered = this.options.beforeSend(payload);
        if (filtered === null) return;
        payload = filtered;
      }

      this._send(payload);
    } catch {
      // Never throw
    }
  }

  captureFromRejection(reason: unknown): void {
    try {
      const err = reason instanceof Error ? reason : new Error(String(reason));
      this.captureError(err);
    } catch {
      // Never throw
    }
  }

  private _send(payload: ErrorPayload): void {
    try {
      // Fire-and-forget — never awaited, never throws
      fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-PUBLIC-KEY': this.publicKey,
        },
        body: JSON.stringify(payload),
        // keepalive ensures the request completes even if the page unloads
        keepalive: true,
      });
    } catch {
      // Never throw
    }
  }
}
