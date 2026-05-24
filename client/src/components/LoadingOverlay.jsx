import React from 'react';
import { Leaf, Loader2 } from 'lucide-react';

const LoadingOverlay = () => {
  return (
    <div className="fixed inset-0 bg-white z-[9999] flex flex-col items-center justify-center overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-evergreen-50 rounded-full -mr-48 -mt-48 blur-3xl opacity-50"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-evergreen-50 rounded-full -ml-48 -mb-48 blur-3xl opacity-50"></div>
      
      <div className="relative flex flex-col items-center">
        {/* Main Logo Animation */}
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-evergreen-100 rounded-3xl rotate-6 animate-pulse"></div>
          <div className="relative h-24 w-24 bg-white rounded-3xl shadow-xl border border-evergreen-100 flex items-center justify-center z-10">
            <Leaf className="h-12 w-12 text-evergreen-600 animate-bounce" />
          </div>
          
          {/* Spinning Ring */}
          <div className="absolute -inset-4 border-2 border-evergreen-200 border-t-evergreen-600 rounded-full animate-spin"></div>
        </div>

        {/* Text Elements */}
        <div className="text-center z-20">
          <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-2">
            Evergreen <span className="text-evergreen-600">EMS</span>
          </h2>
          <div className="flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 text-evergreen-500 animate-spin" />
            <p className="text-slate-500 font-bold text-xs uppercase tracking-[0.3em] animate-pulse">
              Optimizing Your Workspace
            </p>
          </div>
        </div>

        {/* Progress Bar (Visual Only) */}
        <div className="mt-12 w-48 h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-50">
          <div className="h-full bg-evergreen-600 rounded-full w-1/3 animate-[loading_2s_ease-in-out_infinite]"></div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes loading {
          0% { transform: translateX(-100%); width: 30%; }
          50% { width: 60%; }
          100% { transform: translateX(300%); width: 30%; }
        }
      `}} />
    </div>
  );
};

export default LoadingOverlay;

