import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Activity, AlertCircle, CalendarCheck, ClipboardCheck, IndianRupee, Plus, UserCheck, Users, Wrench } from 'lucide-react';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusBars } from '@/components/dashboard/StatusBars';
import { PageHeader } from '@/components/common/PageHeader';
import { AnimatedCard, Badge, Button, CardHeader, EmptyState, Skeleton } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { CustomerStatusBadge } from '@/features/customers/components/CustomerStatusBadge';
import { staggerContainer } from '@/lib/motion';
import { formatDate, getInitials } from '@/utils/format';
import { useDashboardData } from './useDashboardData';

function greeting(): string {
  const hour = Number(new Intl.DateTimeFormat('en-IN', { hour: 'numeric', hour12: false, timeZone: 'Asia/Kolkata' }).format(new Date()));
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardPage() {
  const { profile } = useAuth();
  const { data, error, loading } = useDashboardData();
  const firstName = profile?.displayName.split(' ')[0] ?? '';

  return (
    <div>
      <PageHeader
        title={`${greeting()}, ${firstName}`}
        description="Here’s what’s happening across your customers today."
        actions={
          <Link to="/customers/new">
            <Button tabIndex={-1}>
              <Plus className="h-4 w-4" /> Add customer
            </Button>
          </Link>
        }
      />

      {error && (
        <div className="bg-danger-soft text-danger mb-6 flex items-center gap-3 rounded-2xl px-5 py-4 text-sm font-medium" role="alert">
          <AlertCircle className="h-5 w-5 shrink-0" /> Could not load dashboard data: {error}
        </div>
      )}

      <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-6">
        {/* Summary cards. Live: customers. The rest are clearly marked until their modules exist. */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total customers" value={data?.total} icon={Users} loading={loading} highlight />
          <StatCard label="Active customers" value={data?.active} icon={UserCheck} loading={loading} />
          <StatCard label="Total bookings" icon={CalendarCheck} comingSoon />
          <StatCard label="Revenue" icon={IndianRupee} comingSoon />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <AnimatedCard className="lg:col-span-2">
            <CardHeader title="Recent customers" subtitle="Newest additions" action={<Link to="/customers" className="text-primary text-sm font-semibold hover:underline">View all</Link>} />
            <div className="p-6 pt-4">
              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 4 }, (_, i) => (
                    <Skeleton key={i} className="h-14 w-full" />
                  ))}
                </div>
              ) : !data || data.recent.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No customers yet"
                  description="Customers you add will show up here."
                  action={
                    <Link to="/customers/new">
                      <Button tabIndex={-1}>Add your first customer</Button>
                    </Link>
                  }
                />
              ) : (
                <ul className="divide-line divide-y">
                  {data.recent.map((customer) => (
                    <li key={customer.id}>
                      <Link to={`/customers/${customer.id}`} className="hover:bg-canvas/60 -mx-3 flex items-center gap-4 rounded-xl px-3 py-3 transition-colors">
                        <span className="bg-sage-light text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold">
                          {getInitials(customer.fullName)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="text-ink block truncate text-sm font-semibold">{customer.fullName}</span>
                          <span className="text-muted block truncate text-xs">{customer.city} · added {formatDate(customer.createdAt)}</span>
                        </span>
                        <CustomerStatusBadge status={customer.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </AnimatedCard>

          <AnimatedCard>
            <CardHeader title="Customers by status" subtitle="Live from your records" />
            <div className="p-6 pt-5">
              {loading ? (
                <Skeleton className="h-32 w-full" />
              ) : (
                <StatusBars
                  data={[
                    { label: 'Active', value: data?.active ?? 0, barClass: 'bg-primary' },
                    { label: 'Inactive', value: data?.inactive ?? 0, barClass: 'bg-sage' },
                    { label: 'Blocked', value: data?.blocked ?? 0, barClass: 'bg-accent' },
                  ]}
                />
              )}
            </div>
          </AnimatedCard>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <AnimatedCard>
            <CardHeader title="Upcoming bookings" action={<Badge tone="accent">Soon</Badge>} />
            <EmptyState icon={CalendarCheck} title="Bookings are coming" description="Appointments will appear here once the Bookings module is built." />
          </AnimatedCard>
          <AnimatedCard>
            <CardHeader title="Recent activity" action={<Badge tone="accent">Soon</Badge>} />
            <EmptyState icon={Activity} title="Activity feed is coming" description="Booking, payment and job updates will be listed here." />
          </AnimatedCard>
          <AnimatedCard>
            <CardHeader title="Quick actions" />
            <div className="grid gap-3 p-6 pt-5">
              <Link to="/customers/new">
                <Button variant="secondary" className="w-full justify-start" tabIndex={-1}>
                  <Plus className="h-4 w-4" /> Add customer
                </Button>
              </Link>
              <Button variant="secondary" className="w-full justify-start" disabled>
                <CalendarCheck className="h-4 w-4" /> New booking <Badge tone="accent" className="ml-auto">Soon</Badge>
              </Button>
              <Button variant="secondary" className="w-full justify-start" disabled>
                <ClipboardCheck className="h-4 w-4" /> New job card <Badge tone="accent" className="ml-auto">Soon</Badge>
              </Button>
              <Button variant="secondary" className="w-full justify-start" disabled>
                <Wrench className="h-4 w-4" /> Find TECH PARTNER <Badge tone="accent" className="ml-auto">Soon</Badge>
              </Button>
            </div>
          </AnimatedCard>
        </div>
      </motion.div>
    </div>
  );
}
