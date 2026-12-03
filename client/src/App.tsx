import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { AuthProvider } from '@/contexts/AuthContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { AppRoutes } from '@/routes';
import { isFirebaseConfigured } from '@/lib/firebase';

function ConfigBanner() {
  if (isFirebaseConfigured) return null;
  return (
    <div className="bg-warning-soft text-warning px-4 py-2 text-center text-sm font-semibold">
      Firebase is not configured yet. Copy client/.env.example to client/.env and fill in your Firebase web config.
    </div>
  );
}

export default function App() {
  return (
    // reducedMotion="user": animations are disabled for people who prefer reduced motion.
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ToastProvider>
          <AuthProvider>
            <ConfigBanner />
            <AppRoutes />
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
