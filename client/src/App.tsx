import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import DoctorProfile from "./pages/DoctorProfile";
import DoctorPublicProfile from "./pages/DoctorPublicProfile";
import NewCase from "./pages/NewCase";
import MyCases from "./pages/MyCases";
import AdminDashboard from "./pages/AdminDashboard";
import Resources from "./pages/Resources";
import ApprovedDoctorsManagement from "./pages/ApprovedDoctorsManagement";
import DoctorApproval from "./pages/DoctorApproval";
import PendingApproval from "./pages/PendingApproval";
import MedicalLibrary from "./pages/MedicalLibrary";
import LibraryManagement from "./pages/LibraryManagement";
import SuccessStoryForm from "./pages/SuccessStoryForm";
import DoctorDashboard from "./pages/DoctorDashboard";
import QRCodePage from "./pages/QRCodePage";
import Welcome from "./pages/Welcome";
import InstallPrompt from "./components/InstallPrompt";
import EducationalVideos from "./pages/EducationalVideos";
import AdminVideos from "./pages/AdminVideos";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/profile"} component={DoctorProfile} />
      <Route path={"/my-profile"} component={DoctorPublicProfile} />
      <Route path={"/new-case"} component={NewCase} />
      <Route path={"/cases"} component={MyCases} />
      <Route path={"/admin"} component={AdminDashboard} />
      <Route path={"/resources"} component={Resources} />
      <Route path={"/admin/approved-doctors"} component={ApprovedDoctorsManagement} />
      <Route path={"/admin/doctor-approval"} component={DoctorApproval} />
      <Route path={"/pending-approval"} component={PendingApproval} />
      <Route path={"/library"} component={MedicalLibrary} />
      <Route path={"/admin/library"} component={LibraryManagement} />
      <Route path={"/success-story/:caseId"} component={SuccessStoryForm} />
      <Route path={"/dashboard"} component={DoctorDashboard} />
      <Route path={"/admin/qr-code"} component={QRCodePage} />
      <Route path={"/welcome"} component={Welcome} />
      <Route path={"/videos"} component={EducationalVideos} />
      <Route path={"/admin/videos"} component={AdminVideos} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <InstallPrompt />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
