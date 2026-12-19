import { Briefcase, Building2, CalendarClock, FileText, Files, LayoutDashboard, ListChecks, User, Users } from 'lucide-react';

export function getNavItems(role) {
  if (role === 'EMPLOYER') {
    return [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/manage-jobs', label: 'Manage Jobs', icon: ListChecks },
      { to: '/candidates', label: 'Candidates', icon: Users },
      { to: '/applications', label: 'Applications', icon: FileText },
      { to: '/interviews', label: 'Interviews', icon: CalendarClock },
      { to: '/companies', label: 'Companies', icon: Building2 },
      { to: '/profile', label: 'Profile', icon: User },
    ];
  }
  return [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/jobs', label: 'Jobs', icon: Briefcase },
    { to: '/applications', label: 'Applications', icon: FileText },
    { to: '/interviews', label: 'Interviews', icon: CalendarClock },
    { to: '/companies', label: 'Companies', icon: Building2 },
    { to: '/resumes', label: 'Resumes', icon: Files },
    { to: '/profile', label: 'Profile', icon: User },
  ];
}

// Particle intensity per route (content always wins over atmosphere).
export function intensityFor(pathname) {
  if (pathname.startsWith('/candidates')) return 'dense';
  if (pathname.startsWith('/dashboard') || pathname.startsWith('/interviews')) return 'subtle';
  return 'faint';
}
