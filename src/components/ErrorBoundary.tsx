import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error('Unhandled rendering error:', error, info);
    }
  }

  private handleReload = () => {
    window.location.assign('/');
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
          <div className="w-full rounded-[2rem] border border-[var(--se-border)] bg-[var(--se-surface)] p-8 se-shadow-soft sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-300">
              <AlertTriangle className="h-8 w-8" aria-hidden="true" />
            </div>
            <h1 className="font-display mt-5 text-3xl font-semibold text-[var(--se-text)]">
              Something went wrong
            </h1>
            <p className="mt-2.5 text-sm leading-6 text-[var(--se-text-muted)]">
              An unexpected error interrupted this screen. Reloading usually
              gets you right back on track.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="btn-press mt-7 inline-flex items-center gap-2 rounded-full bg-[var(--se-brand)] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--se-brand-hover)]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Return to home
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
