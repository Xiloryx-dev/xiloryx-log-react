import React from 'react';
import { XiloryxContext } from './XiloryxProvider';
import type { XiloryxContextValue } from './XiloryxProvider';

// Re-export type for internal use
type ContextValue = XiloryxContextValue;

interface ErrorBoundaryProps {
  children: React.ReactNode;
  /** Rendered when an error is caught. Can be any React node. */
  fallback?: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  static contextType = XiloryxContext;
  declare context: ContextValue | null;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    try {
      const ctx = this.context;
      if (ctx) {
        ctx.client.captureError(error, {
          componentStack: info.componentStack ?? undefined,
        });
      }
    } catch {
      // Never throw from error boundary
    }
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}
