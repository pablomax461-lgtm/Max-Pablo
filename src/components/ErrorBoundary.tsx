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
        <div className="flex min-h-screen items-center justify-center bg-[#FAF8F5] px-4 text-[#171412]">
          <div className="w-full max-w-md rounded-xl border border-[#E5DDD3] bg-white p-8">
            <p className="text-xs font-semibold text-[#991B1B]">Application Notice</p>
            <h1 className="mt-2 font-display text-2xl font-semibold">
              Something interrupted your request
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#574E46]">
              Please reload the page to reconnect with Red Square Villas. If you are in the Admin
              Portal, verify that your Google account has been granted owner access.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-lg bg-[#991B1B] px-4 py-2 text-sm font-medium text-white hover:bg-[#7F1D1D]"
              >
                Reload Page
              </button>
              <a
                href="#/"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="rounded-lg border border-[#D6CEC5] px-4 py-2 text-sm font-medium text-[#171412] hover:bg-[#F2EDE6]"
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
