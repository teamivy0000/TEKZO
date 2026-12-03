import {
  BarChart3,
  Bell,
  CalendarCheck,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LifeBuoy,
  MapPin,
  MessageSquare,
  Navigation,
  Settings,
  Star,
  User,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

export interface ModuleConfig {
  key: string;
  label: string;
  path: string;
  icon: LucideIcon;
  /** Shown in the sidebar? (others are reachable from menus / links) */
  inSidebar: boolean;
  /** true = page is a placeholder and not implemented yet */
  placeholder: boolean;
  description: string;
  /** Planned features, listed on placeholder pages */
  planned: string[];
}

/**
 * Single source of truth for navigation, page titles and placeholder pages.
 * To add a module: add an entry here, create its page, and register the route in routes/index.tsx.
 */
export const MODULES: ModuleConfig[] = [
  { key: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, inSidebar: true, placeholder: false, description: 'Your business at a glance.', planned: [] },
  { key: 'customers', label: 'Customers', path: '/customers', icon: Users, inSidebar: true, placeholder: false, description: 'Manage your customer records.', planned: [] },
  {
    key: 'tech-finder', label: 'TECH FINDER', path: '/tech-finder', icon: MapPin, inSidebar: true, placeholder: true,
    description: 'Help customers discover verified TECH PARTNERS and repair shops near them.',
    planned: ['Interactive map with location permission', 'Search by city, area, locality or PIN code', 'Filters: appliance category, availability, rating', 'Distance, opening hours and profile previews', 'Directions and map / list toggle', 'Configurable map provider (keys stay on the server)'],
  },
  {
    key: 'tech-partners', label: 'TECH PARTNERS', path: '/tech-partners', icon: Wrench, inSidebar: true, placeholder: true,
    description: 'Onboard, verify and manage registered TECH PARTNERS.',
    planned: ['Registration with document verification and approval workflow', 'Profile, shop location and service areas', 'Appliance specialisations and availability', 'TECH PARTNER Trust Score (documents, jobs, ratings, punctuality, complaints)', 'Performance analytics'],
  },
  {
    key: 'service-requests', label: 'Service Requests', path: '/service-requests', icon: ClipboardList, inSidebar: true, placeholder: true,
    description: 'Incoming repair requests from customers.',
    planned: ['Appliance, problem description and media attachments', 'Smart repair cost estimator', 'Home service or shop drop-off', 'Emergency repair requests'],
  },
  {
    key: 'bookings', label: 'Bookings', path: '/bookings', icon: CalendarCheck, inSidebar: true, placeholder: true,
    description: 'Home service and shop drop-off bookings.',
    planned: ['Booking statuses shown as a visual timeline', 'Date and time slot selection', 'Cancellation and rescheduling', 'Booking history', 'Duration and estimated completion tracking'],
  },
  {
    key: 'job-cards', label: 'Job Cards', path: '/job-cards', icon: ClipboardCheck, inSidebar: true, placeholder: true,
    description: 'Track every repair job from diagnosis to completion.',
    planned: ['Diagnosis and repair progress updates', 'Parts replaced and spare parts management', 'Digital service history per appliance', 'Warranty tracking'],
  },
  {
    key: 'payments', label: 'Payments', path: '/payments', icon: CreditCard, inSidebar: true, placeholder: true,
    description: 'Payments, receipts and refunds.',
    planned: ['Razorpay integration (UPI, cards, net banking)', 'Backend payment verification (never store raw card data)', 'Transaction history and digital receipts', 'Refund status and pending payments'],
  },
  {
    key: 'reviews', label: 'Reviews', path: '/reviews', icon: Star, inSidebar: true, placeholder: true,
    description: 'Ratings and reviews for TECH PARTNERS.',
    planned: ['Verified reviews from completed bookings only', 'Quality, professionalism, punctuality, communication ratings', 'Average ratings on TECH PARTNER profiles', 'Reporting and moderation'],
  },
  {
    key: 'notifications', label: 'Notifications', path: '/notifications', icon: Bell, inSidebar: true, placeholder: true,
    description: 'Stay up to date on bookings, payments and reminders.',
    planned: ['Booking confirmations and updates', 'Arrival and completion alerts', 'Payment confirmations', 'Follow-up and maintenance reminders'],
  },
  {
    key: 'reports', label: 'Reports', path: '/reports', icon: BarChart3, inSidebar: true, placeholder: true,
    description: 'Business analytics and reports.',
    planned: ['Revenue overview', 'Technician performance analytics', 'Booking and job trends', 'Export'],
  },
  {
    key: 'tracking', label: 'Location Tracking', path: '/tracking', icon: Navigation, inSidebar: false, placeholder: true,
    description: 'Live TECH PARTNER tracking during an active service.',
    planned: ['Live location only after dispatch and with consent', 'Estimated arrival time', 'Arrival notifications', 'Privacy and permission controls'],
  },
  {
    key: 'communication', label: 'Communication', path: '/communication', icon: MessageSquare, inSidebar: false, placeholder: true,
    description: 'Customer and TECH PARTNER conversations.',
    planned: ['One-to-one chat and image sharing', 'Audio and video consultations (via a managed real-time provider)', 'Call history and availability status'],
  },
  {
    key: 'profile', label: 'Profile', path: '/profile', icon: User, inSidebar: false, placeholder: true,
    description: 'Your profile and account details.',
    planned: ['Profile image and contact details', 'Saved addresses', 'Notification and privacy preferences'],
  },
  { key: 'settings', label: 'Settings', path: '/settings', icon: Settings, inSidebar: true, placeholder: true, description: 'Account and business settings.', planned: ['Business details', 'Roles and team members', 'Notification preferences', 'Privacy settings'] },
  {
    key: 'support', label: 'Support', path: '/support', icon: LifeBuoy, inSidebar: false, placeholder: true,
    description: 'Help centre and complaints.',
    planned: ['Help centre', 'Report a problem', 'Booking and payment disputes', 'Complaint tracking'],
  },
];

export const getModule = (key: string): ModuleConfig => {
  const found = MODULES.find((m) => m.key === key);
  if (!found) throw new Error(`Unknown module: ${key}`);
  return found;
};

export function findModuleByPath(pathname: string): ModuleConfig | undefined {
  return MODULES.find((m) => pathname === m.path || pathname.startsWith(`${m.path}/`));
}
