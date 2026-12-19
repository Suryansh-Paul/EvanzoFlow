import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import AuthLayout from './layouts/AuthLayout';
import AdaptiveLayout from './layouts/AdaptiveLayout';
import PublicLayout from './layouts/PublicLayout';
import { BootGate, LandingGate, PublicOnly, RequireAuth, RequireRole } from './routes/guards';
import { Skeleton } from './components/common/Skeleton';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const OnboardingPage = lazy(() => import('./pages/OnboardingPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const JobsPage = lazy(() => import('./pages/JobsPage'));
const ManageJobsPage = lazy(() => import('./pages/ManageJobsPage'));
const JobDetailPage = lazy(() => import('./pages/JobDetailPage'));
const ApplicationsPage = lazy(() => import('./pages/ApplicationsPage'));
const InterviewsPage = lazy(() => import('./pages/InterviewsPage'));
const CompaniesPage = lazy(() => import('./pages/CompaniesPage'));
const CompanyDetailPage = lazy(() => import('./pages/CompanyDetailPage'));
const MyCompanyPage = lazy(() => import('./pages/MyCompanyPage'));
const CandidatesPage = lazy(() => import('./pages/CandidatesPage'));
const ResumesPage = lazy(() => import('./pages/ResumesPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const EditProfilePage = lazy(() => import('./pages/EditProfilePage'));
const LegalPage = lazy(() => import('./pages/LegalPage'));

function PageFallback() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-5 py-16" role="status" aria-label="Loading page">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-4 w-80" />
      <Skeleton className="mt-8 h-40 w-full" />
    </div>
  );
}

export default function App() {
  return (
    <BootGate>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          {/* Public landing (signed-in users are sent to their workspace) */}
          <Route element={<LandingGate><PublicLayout /></LandingGate>}>
            <Route path="/" element={<LandingPage />} />
          </Route>

          <Route element={<PublicOnly />}>
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>
          </Route>

          {/* Browsable by everyone; sidebar workspace when signed in */}
          <Route element={<AdaptiveLayout />}>
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/jobs/:id" element={<JobDetailPage />} />
            <Route path="/companies" element={<CompaniesPage />} />
            <Route path="/companies/:id" element={<CompanyDetailPage />} />
          </Route>

          <Route element={<RequireAuth />}>
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/applications" element={<ApplicationsPage />} />
              <Route path="/interviews" element={<InterviewsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/profile/edit" element={<EditProfilePage />} />
              <Route element={<RequireRole role="EMPLOYER" />}>
                <Route path="/manage-jobs" element={<ManageJobsPage />} />
                <Route path="/company" element={<MyCompanyPage />} />
                <Route path="/candidates" element={<CandidatesPage />} />
              </Route>
              <Route element={<RequireRole role="CANDIDATE" />}>
                <Route path="/resumes" element={<ResumesPage />} />
              </Route>
            </Route>
          </Route>

          {/* Legal pages (standalone layout, accessible signed in or out) */}
          <Route path="/privacy" element={<LegalPage page="privacy" />} />
          <Route path="/terms" element={<LegalPage page="terms" />} />
          <Route path="/licenses" element={<LegalPage page="licenses" />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BootGate>
  );
}
