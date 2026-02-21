export interface XiloryxOptions {
  /**
   * The Xiloryx Log API endpoint.
   * Defaults to 'https://log.xiloryx.fr/api/js-errors'.
   */
  endpoint?: string;

  /**
   * The environment name (e.g. 'production', 'staging').
   */
  environment?: string;

  /**
   * The release / version of your app (e.g. '1.2.3').
   */
  release?: string;

  /**
   * Capture uncaught errors via window.onerror.
   * Default: true
   */
  captureGlobalErrors?: boolean;

  /**
   * Capture unhandled promise rejections via window.onunhandledrejection.
   * Default: true
   */
  captureUnhandledRejections?: boolean;

  /**
   * Optional hook called before sending an error.
   * Return null to discard the error (e.g. filter noise).
   */
  beforeSend?: (payload: ErrorPayload) => ErrorPayload | null;
}

export interface ErrorPayload {
  message: string;
  file: string;
  line: number | null;
  col: number | null;
  stacktrace: string | null;
  context: Record<string, unknown>;
}
