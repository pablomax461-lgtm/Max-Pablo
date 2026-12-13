import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FBF9F5] px-4 text-[#171310]">
          <div className="w-full max-w-md rounded-lg border border-[#DFD6C7] bg-white p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A743B]">
              Application Notice
            </p>
            <h1 className="mt-2 font-display text-2xl font-semibold">
              Something interrupted your request
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5C5349]">
              Please reload the page to reconnect with Red Square Villas. If you are in the Admin
              Portal, verify that your account has been granted owner access.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-md bg-[#8B1A1A] px-4 py-2 text-sm font-medium text-white hover:bg-[#6B1212]"
              >
                Reload Page
              </button>
              <a
                href="#/"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="rounded-md border border-[#DFD6C7] px-4 py-2 text-sm font-medium text-[#171310] hover:bg-[#F3EFE8]"
              >
                Return Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
