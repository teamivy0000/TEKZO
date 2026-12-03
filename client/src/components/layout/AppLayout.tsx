import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { MailWarning } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { Button } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { authService } from '@/services/authService';
import { pageVariants } from '@/lib/motion';

const COLLAPSE_KEY = 'tekzo:sidebar-collapsed';

function VerifyEmailBanner() {
  const { firebaseUser } = useAuth();
  const toast = useToast();
  const [sending, setSending] = useState(false);
  if (!firebaseUser || firebaseUser.emailVerified) return null;

  const resend = async () => {
    setSending(true);
    try {
      await authService.resendVerification(firebaseUser);
      toast.success('Verification email sent. Check your inbox.');
    } catch {
      toast.error('Could not send the email right now. Try again in a minute.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-warning-soft text-warning flex flex-wrap items-center gap-3 px-4 py-2.5 text-sm font-medium sm:px-8">
      <MailWarning className="h-4 w-4" />
      <span>Please verify your email address ({firebaseUser.email}).</span>
      <Button size="sm" variant="secondary" loading={sending} onClick={resend}>
        Resend email
      </Button>
    </div>
  );
}

export function AppLayout() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(COLLAPSE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0');
    } catch {
      /* storage unavailable - ignore */
    }
  }, [collapsed]);

  return (
    <div className="bg-canvas flex min-h-screen">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onOpenMobileMenu={() => setMobileOpen(true)} />
        <VerifyEmailBanner />
        <main className="flex-1 px-4 py-8 sm:px-8">
          <div className="mx-auto max-w-7xl">
            <AnimatePresence mode="wait">
              <motion.div key={location.pathname} variants={pageVariants} initial="initial" animate="animate" exit="exit">
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
