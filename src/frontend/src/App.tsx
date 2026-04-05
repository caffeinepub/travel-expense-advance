import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import {
  BarChart3,
  Bell,
  ChevronRight,
  FilePlus,
  HelpCircle,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Plane,
  Settings,
  User,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { type AdvanceRequest, RequestStatus } from "./backend";
import { KPICards } from "./components/KPICards";
import { LoginPage } from "./components/LoginPage";
import { ProfileSetupModal } from "./components/ProfileSetupModal";
import { RequestDetailModal } from "./components/RequestDetailModal";
import { RequestForm } from "./components/RequestForm";
import { RequestsTable } from "./components/RequestsTable";
import { StatusBadge } from "./components/StatusBadge";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import {
  useGetAllRequests,
  useGetMyRequests,
  useGetSummaryStats,
  useGetUserProfile,
  useIsAdmin,
} from "./hooks/useQueries";

type ActiveSection = "dashboard" | "new-request" | "my-requests";

export default function App() {
  const { identity, isInitializing, clear } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const [activeSection, setActiveSection] =
    useState<ActiveSection>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<AdvanceRequest | null>(
    null,
  );
  const [detailOpen, setDetailOpen] = useState(false);
  const [showProfileSetup, setShowProfileSetup] = useState(false);
  const [profileName, setProfileName] = useState("");

  const summaryQuery = useGetSummaryStats();
  const isAdminQuery = useIsAdmin();
  const profileQuery = useGetUserProfile();
  const myRequestsQuery = useGetMyRequests();
  const allRequestsQuery = useGetAllRequests();

  const isAdmin = isAdminQuery.data ?? false;
  const requests = isAdmin
    ? (allRequestsQuery.data ?? [])
    : (myRequestsQuery.data ?? []);
  const requestsLoading = isAdmin
    ? allRequestsQuery.isLoading
    : myRequestsQuery.isLoading;

  // Sorted by most recent
  const sortedRequests = [...requests].sort(
    (a, b) => Number(b.submittedAt) - Number(a.submittedAt),
  );

  // Show profile setup once profile is loaded and name is empty
  const profileLoaded =
    !profileQuery.isLoading && profileQuery.data !== undefined;
  const hasProfile = !!profileQuery.data?.name;
  const shouldShowProfileSetup =
    isAuthenticated && profileLoaded && !hasProfile && !showProfileSetup;

  const displayName =
    profileName ||
    profileQuery.data?.name ||
    identity?.getPrincipal().toString().substring(0, 10);

  const handleProfileComplete = (name: string) => {
    setProfileName(name);
    setShowProfileSetup(false);
  };

  const handleViewRequest = (req: AdvanceRequest) => {
    setSelectedRequest(req);
    setDetailOpen(true);
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 bg-teal/10 rounded-xl flex items-center justify-center mx-auto">
            <Plane className="w-6 h-6 text-teal animate-pulse" />
          </div>
          <p className="text-sm text-muted-foreground">Loading TravelPay...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Toaster position="top-right" richColors />

      {/* Profile Setup Modal */}
      <ProfileSetupModal
        open={shouldShowProfileSetup || showProfileSetup}
        onComplete={handleProfileComplete}
      />

      {/* Request Detail Modal */}
      <RequestDetailModal
        request={selectedRequest}
        isAdmin={isAdmin}
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
      />

      {/* Header */}
      <header className="bg-card border-b border-border px-4 md:px-6 h-14 flex items-center justify-between sticky top-0 z-30">
        {/* Left: Brand + Mobile Menu */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="md:hidden p-1.5 rounded-md hover:bg-muted"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
            data-ocid="header.toggle"
          >
            {sidebarOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-teal rounded-md flex items-center justify-center">
              <Plane className="w-4 h-4 text-white" />
            </div>
            <span className="text-base font-bold text-navy tracking-tight">
              TravelPay
            </span>
          </div>
        </div>

        {/* Center: Nav (desktop) */}
        <nav
          className="hidden md:flex items-center gap-1"
          aria-label="Main navigation"
        >
          {(
            [
              { id: "dashboard", label: "Dashboard" },
              { id: "new-request", label: "New Request" },
              { id: "my-requests", label: "My Requests" },
            ] as { id: ActiveSection; label: string }[]
          ).map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeSection === item.id
                  ? "bg-teal/10 text-teal"
                  : "text-foreground/70 hover:text-foreground hover:bg-muted"
              }`}
              data-ocid={`nav.${item.id.replace("-", "_")}.link`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right: Actions + Avatar */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="p-2 rounded-md hover:bg-muted"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4 text-foreground/60" />
          </button>
          <button
            type="button"
            className="p-2 rounded-md hover:bg-muted"
            aria-label="Settings"
          >
            <Settings className="w-4 h-4 text-foreground/60" />
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-lg hover:bg-muted"
                data-ocid="header.user.dropdown_menu"
              >
                <Avatar className="w-7 h-7">
                  <AvatarFallback className="bg-navy text-white text-xs font-semibold">
                    {(displayName ?? "U").substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden md:block text-sm font-medium text-foreground max-w-[120px] truncate">
                  {displayName}
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground rotate-90" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => setShowProfileSetup(true)}>
                <User className="w-4 h-4 mr-2" /> Edit Profile
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={clear}
                className="text-destructive focus:text-destructive"
                data-ocid="header.logout.button"
              >
                <LogOut className="w-4 h-4 mr-2" /> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          } md:translate-x-0 fixed md:static inset-y-0 left-0 top-14 z-20 w-56 bg-sidebar border-r border-sidebar-border flex-shrink-0 transition-transform duration-200 md:transition-none`}
          data-ocid="sidebar.panel"
        >
          <div className="p-3 space-y-1">
            <SidebarItem
              icon={LayoutDashboard}
              label="Dashboard"
              active={activeSection === "dashboard"}
              onClick={() => {
                setActiveSection("dashboard");
                setSidebarOpen(false);
              }}
              ocid="sidebar.dashboard.link"
            />
            <SidebarItem
              icon={FilePlus}
              label="Submit Request"
              active={activeSection === "new-request"}
              onClick={() => {
                setActiveSection("new-request");
                setSidebarOpen(false);
              }}
              ocid="sidebar.new_request.link"
            />
            <SidebarItem
              icon={History}
              label="Request History"
              active={activeSection === "my-requests"}
              onClick={() => {
                setActiveSection("my-requests");
                setSidebarOpen(false);
              }}
              ocid="sidebar.my_requests.link"
            />
            <div className="pt-2 border-t border-sidebar-border mt-2">
              <SidebarItem
                icon={User}
                label="Profile"
                active={false}
                onClick={() => setShowProfileSetup(true)}
                ocid="sidebar.profile.link"
              />
              <SidebarItem
                icon={BarChart3}
                label="Reports"
                active={false}
                onClick={() => setActiveSection("dashboard")}
                ocid="sidebar.reports.link"
              />
              <SidebarItem
                icon={HelpCircle}
                label="Help"
                active={false}
                onClick={() => {}}
                ocid="sidebar.help.link"
              />
            </div>
            <div className="pt-2 border-t border-sidebar-border mt-2">
              <SidebarItem
                icon={LogOut}
                label="Logout"
                active={false}
                onClick={clear}
                ocid="sidebar.logout.button"
                danger
              />
            </div>
          </div>
        </aside>

        {/* Sidebar overlay for mobile */}
        {sidebarOpen && (
          // biome-ignore lint/a11y/useKeyWithClickEvents: overlay click-to-close
          <div
            className="fixed inset-0 top-14 bg-black/30 z-10 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          <div className="max-w-[1400px] mx-auto p-4 md:p-6">
            {activeSection === "dashboard" && (
              <DashboardSection
                stats={summaryQuery.data ?? []}
                statsLoading={summaryQuery.isLoading}
                requests={sortedRequests}
                requestsLoading={requestsLoading}
                isAdmin={isAdmin}
                profileName={profileQuery.data?.name || displayName || ""}
                onViewRequest={handleViewRequest}
                onNewRequest={() => setActiveSection("new-request")}
              />
            )}
            {activeSection === "new-request" && (
              <NewRequestSection
                defaultEmployeeName={profileQuery.data?.name || ""}
                onSuccess={() => setActiveSection("my-requests")}
              />
            )}
            {activeSection === "my-requests" && (
              <MyRequestsSection
                requests={sortedRequests}
                isLoading={requestsLoading}
                isAdmin={isAdmin}
                onViewRequest={handleViewRequest}
              />
            )}
          </div>
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-foreground/5 border-t border-border px-6 py-3 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()}. Built with ♥ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-teal hover:underline"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}

/* ===================== Sub-Sections ===================== */

interface DashboardSectionProps {
  stats: import("./backend").RequestSummary[];
  statsLoading: boolean;
  requests: AdvanceRequest[];
  requestsLoading: boolean;
  isAdmin: boolean;
  profileName: string;
  onViewRequest: (req: AdvanceRequest) => void;
  onNewRequest: () => void;
}

function DashboardSection({
  stats,
  statsLoading,
  requests,
  requestsLoading,
  profileName,
  onViewRequest,
  onNewRequest,
}: DashboardSectionProps) {
  const recentRequests = requests.slice(0, 10);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Page Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            My Travel Expense Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {profileName
              ? `Welcome back, ${profileName}`
              : "Manage your travel advance requests"}
          </p>
        </div>
        <Button
          onClick={onNewRequest}
          className="bg-navy text-white hover:bg-navy/90 font-medium"
          data-ocid="dashboard.new_request.primary_button"
        >
          <FilePlus className="w-4 h-4 mr-2" />
          Submit New Request
        </Button>
      </div>

      {/* KPI Cards */}
      <KPICards stats={stats} isLoading={statsLoading} />

      {/* Recent Requests Table */}
      <div className="bg-card rounded-lg border border-border shadow-card overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">
            Recent Advance Requests
          </h2>
          <span className="text-xs text-muted-foreground">
            {recentRequests.length} request
            {recentRequests.length !== 1 ? "s" : ""}
          </span>
        </div>
        <RequestsTable
          requests={recentRequests}
          isLoading={requestsLoading}
          onView={onViewRequest}
        />
      </div>
    </motion.div>
  );
}

interface NewRequestSectionProps {
  defaultEmployeeName: string;
  onSuccess: () => void;
}

function NewRequestSection({
  defaultEmployeeName,
  onSuccess,
}: NewRequestSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-2xl mx-auto"
    >
      <div className="bg-card rounded-lg border border-border shadow-card overflow-hidden">
        {/* Form Header */}
        <div className="px-6 py-4 bg-teal">
          <h2 className="text-base font-semibold text-white">
            Submit New Travel Advance Request
          </h2>
          <p className="text-white/80 text-xs mt-0.5">
            Fill in the details below to request a travel expense advance
          </p>
        </div>
        <div className="p-6">
          <RequestForm
            defaultEmployeeName={defaultEmployeeName}
            onSuccess={onSuccess}
          />
        </div>
      </div>
    </motion.div>
  );
}

interface MyRequestsSectionProps {
  requests: AdvanceRequest[];
  isLoading: boolean;
  isAdmin: boolean;
  onViewRequest: (req: AdvanceRequest) => void;
}

function MyRequestsSection({
  requests,
  isLoading,
  isAdmin,
  onViewRequest,
}: MyRequestsSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {isAdmin ? "All Requests" : "My Requests"}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {isAdmin
              ? "All employee travel advance requests"
              : "Your submitted travel advance requests"}
          </p>
        </div>
        <span className="text-sm text-muted-foreground bg-muted px-3 py-1 rounded-full">
          {requests.length} total
        </span>
      </div>

      {/* Status summary chips */}
      {!isLoading && requests.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {Object.values(RequestStatus).map((status) => {
            const count = requests.filter((r) => r.status === status).length;
            if (count === 0) return null;
            return (
              <div key={status} className="flex items-center gap-1.5">
                <StatusBadge status={status} />
                <span className="text-xs text-muted-foreground">({count})</span>
              </div>
            );
          })}
        </div>
      )}

      <div className="bg-card rounded-lg border border-border shadow-card overflow-hidden">
        <RequestsTable
          requests={requests}
          isLoading={isLoading}
          onView={onViewRequest}
        />
      </div>
    </motion.div>
  );
}

/* ===================== Sidebar Item ===================== */

interface SidebarItemProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  active: boolean;
  onClick: () => void;
  ocid: string;
  danger?: boolean;
}

function SidebarItem({
  icon: Icon,
  label,
  active,
  onClick,
  ocid,
  danger,
}: SidebarItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-ocid={ocid}
      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        active
          ? "bg-teal/10 text-teal"
          : danger
            ? "text-destructive hover:bg-destructive/10"
            : "text-foreground/70 hover:text-foreground hover:bg-muted"
      }`}
    >
      <Icon className="w-4 h-4 flex-shrink-0" />
      {label}
    </button>
  );
}

// Keep Skeleton imported to avoid unused import warning (used in DashboardSection indirectly)
export { Skeleton };
