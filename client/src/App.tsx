import { Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

/* Pages */
const Landing = lazy(() => import("@/pages/Landing"));
const Login = lazy(() => import("@/pages/Login"));
const Register = lazy(() => import("@/pages/Register"));
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const ResumeAnalyzer = lazy(() => import("@/pages/ResumeAnalyzer"));
const InterviewSetup = lazy(() => import("@/pages/InterviewSetup"));
const InterviewSession = lazy(() => import("@/pages/InterviewSession"));
const InterviewResults = lazy(() => import("@/pages/InterviewResults"));
const SkillGap = lazy(() => import("@/pages/SkillGap"));
const RoadmapGenerator = lazy(() => import("@/pages/RoadmapGenerator"));
const Leaderboard = lazy(() => import("@/pages/Leaderboard"));
const DailyChallenge = lazy(() => import("@/pages/DailyChallenge"));
const CareerCoach = lazy(() => import("@/pages/CareerCoach"));
const Profile = lazy(() => import("@/pages/Profile"));
const AdminPanel = lazy(() => import("@/pages/AdminPanel"));

function FullLoader() {
  return (
    <div className="flex h-screen items-center justify-center bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <div className="text-center">
        <div className="icon-wrap gradient-bg mx-auto mb-4 pulse-glow">
          <Loader2 size={22} className="animate-spin text-white" />
        </div>

        <p className="text-sm text-[var(--text-secondary)]">
          Loading HireMind AI...
        </p>
      </div>
    </div>
  );
}

function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <FullLoader />;

  return isAuthenticated ? (
    <>{children}</>
  ) : (
    <Navigate to="/login" replace />
  );
}

function AdminRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth();

  return user?.role === "admin" ? (
    <>{children}</>
  ) : (
    <Navigate to="/dashboard" replace />
  );
}

export default function App() {
  return (
    <Suspense fallback={<FullLoader />}>
      <Routes>
        {/* Public */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

      {/* Protected */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/resume"
        element={
          <ProtectedRoute>
            <ResumeAnalyzer />
          </ProtectedRoute>
        }
      />

      <Route
        path="/interview/setup"
        element={
          <ProtectedRoute>
            <InterviewSetup />
          </ProtectedRoute>
        }
      />

      <Route
        path="/interview/session/:id"
        element={
          <ProtectedRoute>
            <InterviewSession />
          </ProtectedRoute>
        }
      />

      <Route
        path="/interview/results/:id"
        element={
          <ProtectedRoute>
            <InterviewResults />
          </ProtectedRoute>
        }
      />

      <Route
        path="/skills"
        element={
          <ProtectedRoute>
            <SkillGap />
          </ProtectedRoute>
        }
      />

      <Route
        path="/roadmap"
        element={
          <ProtectedRoute>
            <RoadmapGenerator />
          </ProtectedRoute>
        }
      />

      <Route
        path="/leaderboard"
        element={
          <ProtectedRoute>
            <Leaderboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/challenge"
        element={
          <ProtectedRoute>
            <DailyChallenge />
          </ProtectedRoute>
        }
      />

      <Route
        path="/coach"
        element={
          <ProtectedRoute>
            <CareerCoach />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      {/* Admin */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <AdminPanel />
            </AdminRoute>
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
