import { createBrowserRouter } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import DailyLog from "./pages/DailyLog";
import Reports from "./pages/Reports";
import Profile from "./pages/Profile";
import TextAnalysis from "./pages/TextAnalysis";
import VoiceAnalysis from "./pages/VoiceAnalysis";
import VideoAnalysis from "./pages/VideoAnalysis";
import AnalysisHistory from "./pages/AnalysisHistory";
import EmergencySupport from "./pages/EmergencySupport";
import ProtectedRoute from "./components/ProtectedRoute";
import PersonalizedCare from "./pages/PersonalizedCare";
import BipolarRiskReport from "./pages/BipolarRiskReport";
import BipolarCarePlan from "./pages/BipolarCarePlan";
import BipolarCareHistory from "./pages/BipolarCareHistory";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />
  },
  {
    path: "/home",
    element: <Home />
  },
  {
    path: "/login",
    element: <Login />
  },
  {
    path: "/register",
    element: <Register />
  },
  {
    path: "/dashboard",
    element: (
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    )
  },
  {
    path: "/daily-log",
    element: (
      <ProtectedRoute>
        <DailyLog />
      </ProtectedRoute>
    )
  },
  {
    path: "/reports",
    element: (
      <ProtectedRoute>
        <Reports />
      </ProtectedRoute>
    )
  },
  {
    path: "/profile",
    element: (
      <ProtectedRoute>
        <Profile />
      </ProtectedRoute>
    )
  },
  {
    path: "/text-analysis",
    element: (
      <ProtectedRoute>
        <TextAnalysis />
      </ProtectedRoute>
    )
  },
  {
    path: "/voice-analysis",
    element: (
      <ProtectedRoute>
        <VoiceAnalysis />
      </ProtectedRoute>
    )
  },
  {
    path: "/video-analysis",
    element: (
      <ProtectedRoute>
        <VideoAnalysis />
      </ProtectedRoute>
    )
  },
  {
    path: "/analysis-history",
    element: (
      <ProtectedRoute>
        <AnalysisHistory />
      </ProtectedRoute>
    )
  },
  {
    path: "/emergency-support",
    element: (
      <ProtectedRoute>
        <EmergencySupport />
      </ProtectedRoute>
    )
  },
  {
  path: "/personalized-care",
  element: (
    <ProtectedRoute>
      <PersonalizedCare />
    </ProtectedRoute>
  )
},
{
  path: "/bipolar-risk-report",
  element: (
    <ProtectedRoute>
      <BipolarRiskReport />
    </ProtectedRoute>
  ),
},
{
path:"/bipolar-care-plan",
  element:(
    <ProtectedRoute>
      <BipolarCarePlan />
    </ProtectedRoute>
  ),
},
{
  path:"/bipolar-care-history",
  element:(
    <ProtectedRoute>
      <BipolarCareHistory />
    </ProtectedRoute>
),
}

]);

export default router;