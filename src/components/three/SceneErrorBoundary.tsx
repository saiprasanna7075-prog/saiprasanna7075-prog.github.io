import React from 'react';
import { Layers, RefreshCw } from 'lucide-react';

interface SceneErrorBoundaryProps {
  children: React.ReactNode;
  onSwitchTo2D: () => void;
}

interface SceneErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class SceneErrorBoundary extends React.Component<
  SceneErrorBoundaryProps,
  SceneErrorBoundaryState
> {
  constructor(props: SceneErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): SceneErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'WebGL rendering error'
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#050508] p-6 text-center">
          <div className="glass-panel max-w-md rounded-3xl p-7">
            <div className="font-mono-tech text-xs tracking-widest text-[#D4AF37]">
              3D RENDERER RECOVERY
            </div>
            <h2 className="mt-2 font-display text-xl font-bold text-[#F5F5F7]">
              WebGL Context Interrupted
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#F5F5F7]/75">
              {this.state.errorMessage}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, errorMessage: '' })}
                className="inline-flex items-center gap-2 rounded-full border border-[#00E5FF]/50 bg-[#00E5FF]/15 px-5 py-2.5 font-display text-xs font-semibold text-[#00E5FF] cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Retry 3D Mode
              </button>
              <button
                type="button"
                onClick={this.props.onSwitchTo2D}
                className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-5 py-2.5 font-display text-xs font-semibold text-[#D4AF37] cursor-pointer"
              >
                <Layers className="h-3.5 w-3.5" /> Open 2D Interactive View
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
