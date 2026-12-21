import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AuthProvider } from "./lib/auth";
import { LandingPage } from "./pages/Landing";
import { AuditFormPage } from "./pages/AuditForm";
import { AuditResultPage } from "./pages/AuditResult";
import { LoginPage } from "./pages/Login";
import { NotFoundPage } from "./pages/NotFound";
import { OpsLayout } from "./pages/ops/OpsLayout";
import { OpsOverviewPage } from "./pages/ops/Overview";
import { OpsClientsPage } from "./pages/ops/Clients";
import { OpsClientDetailPage } from "./pages/ops/ClientDetail";
import { OpsContentPage } from "./pages/ops/Content";
import { OpsApprovalsPage } from "./pages/ops/Approvals";
import { OpsRecallPage } from "./pages/ops/Recall";
import { OpsReportsPage } from "./pages/ops/Reports";
import { PortalLayout } from "./pages/portal/PortalLayout";
import { PortalOverviewPage } from "./pages/portal/Overview";
import { PortalApprovalsPage } from "./pages/portal/Approvals";
import { PortalContentPage } from "./pages/portal/Content";
import { PortalReviewsPage } from "./pages/portal/Reviews";
import { PortalRecallPage } from "./pages/portal/Recall";
import { PortalBookingsPage } from "./pages/portal/Bookings";
import { PortalReportPage } from "./pages/portal/Report";

const router = createBrowserRouter([
  { path: "/", element: <LandingPage /> },
  { path: "/audit", element: <AuditFormPage /> },
  { path: "/audit/hasil/:id", element: <AuditResultPage /> },
  { path: "/login", element: <LoginPage /> },
  {
    path: "/dashboard",
    element: <OpsLayout />,
    children: [
      { index: true, element: <OpsOverviewPage /> },
      { path: "clients", element: <OpsClientsPage /> },
      { path: "clients/:id", element: <OpsClientDetailPage /> },
      { path: "content", element: <OpsContentPage /> },
      { path: "approvals", element: <OpsApprovalsPage /> },
      { path: "recall", element: <OpsRecallPage /> },
      { path: "reports", element: <OpsReportsPage /> },
    ],
  },
  {
    path: "/portal",
    element: <PortalLayout />,
    children: [
      { index: true, element: <PortalOverviewPage /> },
      { path: "approvals", element: <PortalApprovalsPage /> },
      { path: "content", element: <PortalContentPage /> },
      { path: "reviews", element: <PortalReviewsPage /> },
      { path: "recall", element: <PortalRecallPage /> },
      { path: "bookings", element: <PortalBookingsPage /> },
      { path: "report", element: <PortalReportPage /> },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
]);

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}
