import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Separator } from '@/components/ui/separator';
import { McmsSidebar } from '@/components/mcms-sidebar';
import { ReportsSidebar } from '@/components/reports-sidebar';
import { HomeworkSidebar } from '@/components/homework-sidebar';
import { ErrorBoundary } from '@/components/error-boundary';
import { useAuth } from '@/hooks/useAuth';
import { isMcmsPasskeyAuthenticated } from '@/lib/auth';
import { Loader2 } from 'lucide-react';
import { Suspense, lazy } from 'react';
import { 
  PageLoading, 
  ModuleSelectionPageLoading,
  LoginPageLoading,
  CollectPageLoading, 
  StudentsPageLoading, 
  ReceiptsPageLoading, 
  DuesPageLoading, 
  SettingsPageLoading,
  AboutPageLoading,
  GroupsPageLoading,
  ReportsDashboardLoading,
  MonthlyResultsPageLoading,
  MarksEntryPageLoading,
  RankingsPageLoading,
  StudentReportsPageLoading,
  BlankMarksSheetPageLoading,
  ResultSettingsPageLoading,
  HomeworkDashboardLoading,
  HomeworkRecordLoading,
  HomeworkReportsLoading,
} from '@/components/loading-skeletons';
import { getApiBase } from '@/lib/constants';

function DynamicSuspenseFallback() {
  const path = (window.location.pathname + window.location.hash).toLowerCase();
  
  if (path.includes('/login')) {
    return <LoginPageLoading />;
  }
  if (path.includes('/reports/dashboard') || path.endsWith('/reports') || path.endsWith('/reports/')) {
    return <ReportsDashboardLoading />;
  }
  if (path.includes('/reports/') && path.includes('/marks')) {
    return <MarksEntryPageLoading />;
  }
  if (path.includes('/reports/monthly')) {
    return <MonthlyResultsPageLoading />;
  }
  if (path.includes('/reports/rankings')) {
    return <RankingsPageLoading />;
  }
  if (path.includes('/reports/student-reports')) {
    return <StudentReportsPageLoading />;
  }
  if (path.includes('/reports/blank-sheet')) {
    return <BlankMarksSheetPageLoading />;
  }
  if (path.includes('/reports/settings')) {
    return <ResultSettingsPageLoading />;
  }
  if (path.includes('/homework/dashboard') || path.endsWith('/homework') || path.endsWith('/homework/')) {
    return <HomeworkDashboardLoading />;
  }
  if (path.includes('/homework/record')) {
    return <HomeworkRecordLoading />;
  }
  if (path.includes('/homework/reports')) {
    return <HomeworkReportsLoading />;
  }
  if (path.includes('/homework/settings')) {
    return <SettingsPageLoading />;
  }
  if (path.includes('/students')) {
    return <StudentsPageLoading />;
  }
  if (path.includes('/groups')) {
    return <GroupsPageLoading />;
  }
  if (path.includes('/collect')) {
    return <CollectPageLoading />;
  }
  if (path.includes('/receipts')) {
    return <ReceiptsPageLoading />;
  }
  if (path.includes('/dues')) {
    return <DuesPageLoading />;
  }
  if (path.includes('/settings')) {
    return <SettingsPageLoading />;
  }
  if (path.includes('/about')) {
    return <AboutPageLoading />;
  }
  
  // Root / Module Selection fallback
  const cleanPath = path.replace(/\/+$/, '');
  if (
    cleanPath === '' || 
    cleanPath === '/' || 
    cleanPath.endsWith('/money collection 2k') || 
    cleanPath.endsWith('/money%20collection%202k')
  ) {
    return <ModuleSelectionPageLoading />;
  }
  
  return <PageLoading />;
}

// Lazy load MCMS pages
const LoginPage = lazy(() => import('@/pages/LoginPage'));
const ModuleSelectionPage = lazy(() => import('@/pages/ModuleSelectionPage'));
const StudentsPage = lazy(() => import('@/pages/StudentsPage'));
const CollectPage = lazy(() => import('@/pages/CollectPage'));
const ReceiptsPage = lazy(() => import('@/pages/ReceiptsPage'));
const DuesPage = lazy(() => import('@/pages/DuesPage'));
const SettingsPage = lazy(() => import('@/pages/SettingsPage'));
const AboutPage = lazy(() => import('@/pages/AboutPage'));
const GroupsPage = lazy(() => import('@/pages/GroupsPage'));

// Lazy load Reports pages
const ReportsDashboard = lazy(() => import('@/pages/reports/ReportsDashboard'));
const MonthlyResultsPage = lazy(() => import('@/pages/reports/MonthlyResultsPage'));
const MarksEntryPage = lazy(() => import('@/pages/reports/MarksEntryPage'));
const RankingsPage = lazy(() => import('@/pages/reports/RankingsPage'));
const StudentReportsPage = lazy(() => import('@/pages/reports/StudentReportsPage'));
const BlankMarksSheetPage = lazy(() => import('@/pages/reports/BlankMarksSheetPage'));
const ResultSettingsPage = lazy(() => import('@/pages/reports/ResultSettingsPage'));

// Lazy load Homework pages
const HomeworkDashboard = lazy(() => import('@/pages/homework/HomeworkDashboard'));
const HomeworkRecordPage = lazy(() => import('@/pages/homework/HomeworkRecordPage'));
const HomeworkReportsPage = lazy(() => import('@/pages/homework/HomeworkReportsPage'));
const HomeworkSettingsPage = lazy(() => import('@/pages/homework/HomeworkSettingsPage'));

/** Auth guard — only renders children if logged in */
function AuthGuard() {
  const { isLoggedIn, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

/** Client-side Passkey guard for MCMS module */
function McmsPasskeyGuard() {
  if (!isMcmsPasskeyAuthenticated()) {
    return <Navigate to="/?require_mcms=1" replace />;
  }
  return <Outlet />;
}

/** MCMS module layout with sidebar */
function McmsLayout() {
  return (
    <SidebarProvider>
      <McmsSidebar />
      <SidebarInset className="min-w-0 min-h-screen max-w-full overflow-x-hidden">
        <header className="no-print sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between border-b bg-background/80 backdrop-blur-md px-4 gap-4">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 !h-4" />
            <div className="text-sm font-medium text-muted-foreground hidden sm:block">
              Money Collection Management System
            </div>
            <div className="text-sm font-medium text-muted-foreground block sm:hidden">
              MCMS
            </div>
          </div>
        </header>
        <div className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden w-full max-w-full">
          <ErrorBoundary>
            <Suspense fallback={<DynamicSuspenseFallback />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

/** Reports module layout with sidebar */
function ReportsLayout() {
  return (
    <SidebarProvider>
      <ReportsSidebar />
      <SidebarInset className="min-w-0 min-h-screen max-w-full overflow-x-hidden">
        <header className="no-print sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between border-b bg-background/80 backdrop-blur-md px-4 gap-4">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 !h-4" />
            <div className="text-sm font-medium text-muted-foreground hidden sm:block">
              Student Report Card Management
            </div>
            <div className="text-sm font-medium text-muted-foreground block sm:hidden">
              Report Cards
            </div>
          </div>
        </header>
        <div className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden w-full max-w-full">
          <ErrorBoundary>
            <Suspense fallback={<DynamicSuspenseFallback />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

/** Homework module layout with sidebar */
function HomeworkLayout() {
  return (
    <SidebarProvider>
      <HomeworkSidebar />
      <SidebarInset className="min-w-0 min-h-screen max-w-full overflow-x-hidden">
        <header className="no-print sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between border-b bg-background/80 backdrop-blur-md px-4 gap-4">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 !h-4" />
            <div className="text-sm font-medium text-muted-foreground hidden sm:block">
              Home Work Report Management
            </div>
            <div className="text-sm font-medium text-muted-foreground block sm:hidden">
              Home Work Report
            </div>
          </div>
        </header>
        <div className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden w-full max-w-full">
          <ErrorBoundary>
            <Suspense fallback={<DynamicSuspenseFallback />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

/** Helper to preserve search params and hash when redirecting legacy routes */
function LegacyRedirect({ to }: { to: string }) {
  const location = useLocation();
  return <Navigate to={`${to}${location.search}${location.hash}`} replace />;
}

export default function App() {
  return (
    <TooltipProvider delayDuration={0}>
      <BrowserRouter basename={getApiBase() || undefined}>
        <Routes>
          {/* Public route */}
          <Route
            path="/login"
            element={
              <Suspense fallback={<LoginPageLoading />}>
                <LoginPage />
              </Suspense>
            }
          />

          {/* Authenticated routes */}
          <Route element={<AuthGuard />}>
            {/* Module Selection */}
            <Route
              path="/"
              element={
                <Suspense fallback={<ModuleSelectionPageLoading />}>
                  <ModuleSelectionPage />
                </Suspense>
              }
            />

            {/* MCMS Module with Passkey Protection */}
            <Route element={<McmsPasskeyGuard />}>
              <Route path="/mcms" element={<McmsLayout />}>
                <Route index element={<Navigate to="/mcms/students" replace />} />
                <Route path="students" element={<StudentsPage />} />
                <Route path="groups" element={<GroupsPage />} />
                <Route path="collect" element={<CollectPage />} />
                <Route path="receipts" element={<ReceiptsPage />} />
                <Route path="dues" element={<DuesPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="about" element={<AboutPage />} />
              </Route>

              {/* Legacy route redirects (backward compatibility) */}
              <Route path="/students" element={<LegacyRedirect to="/mcms/students" />} />
              <Route path="/groups" element={<LegacyRedirect to="/mcms/groups" />} />
              <Route path="/collect" element={<LegacyRedirect to="/mcms/collect" />} />
              <Route path="/receipts" element={<LegacyRedirect to="/mcms/receipts" />} />
              <Route path="/dues" element={<LegacyRedirect to="/mcms/dues" />} />
              <Route path="/settings" element={<LegacyRedirect to="/mcms/settings" />} />
              <Route path="/about" element={<LegacyRedirect to="/mcms/about" />} />
            </Route>

            {/* Reports Module */}
            <Route path="/reports" element={<ReportsLayout />}>
              <Route index element={<Navigate to="/reports/dashboard" replace />} />
              <Route path="dashboard" element={<ReportsDashboard />} />
              <Route path="monthly" element={<MonthlyResultsPage />} />
              <Route path="monthly/:periodId/marks" element={<MarksEntryPage />} />
              <Route path="rankings" element={<RankingsPage />} />
              <Route path="student-reports" element={<StudentReportsPage />} />
              <Route path="blank-sheet" element={<BlankMarksSheetPage />} />
              <Route path="settings" element={<ResultSettingsPage />} />
            </Route>

            {/* Homework Module */}
            <Route path="/homework" element={<HomeworkLayout />}>
              <Route index element={<Navigate to="/homework/dashboard" replace />} />
              <Route
                path="dashboard"
                element={
                  <Suspense fallback={<HomeworkDashboardLoading />}>
                    <HomeworkDashboard />
                  </Suspense>
                }
              />
              <Route
                path="record"
                element={
                  <Suspense fallback={<HomeworkRecordLoading />}>
                    <HomeworkRecordPage />
                  </Suspense>
                }
              />
              <Route
                path="reports"
                element={
                  <Suspense fallback={<HomeworkReportsLoading />}>
                    <HomeworkReportsPage />
                  </Suspense>
                }
              />
              <Route
                path="settings"
                element={
                  <Suspense fallback={<SettingsPageLoading />}>
                    <HomeworkSettingsPage />
                  </Suspense>
                }
              />
            </Route>
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  );
}
