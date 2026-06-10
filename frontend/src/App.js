import "@/index.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import Pipeline from "@/pages/Pipeline";
import Policies from "@/pages/Policies";
import PolicyDetail from "@/pages/PolicyDetail";
import PolicyChecking from "@/pages/PolicyChecking";
import Exceptions from "@/pages/Exceptions";
import Submissions from "@/pages/Submissions";
import MarketClearance from "@/pages/MarketClearance";
import Quoting from "@/pages/Quoting";
import Proposal from "@/pages/Proposal";
import Binding from "@/pages/Binding";
import Issuance from "@/pages/Issuance";
import Release from "@/pages/Release";
import Reports from "@/pages/Reports";
import ValidationRules from "@/pages/ValidationRules";
import Integrations from "@/pages/Integrations";
import Carriers from "@/pages/Carriers";

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors closeButton />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/pipeline" element={<Pipeline />} />
          <Route path="/policies" element={<Policies />} />
          <Route path="/policies/:id" element={<PolicyDetail />} />
          <Route path="/submissions" element={<Submissions />} />
          <Route path="/market-clearance" element={<MarketClearance />} />
          <Route path="/quoting" element={<Quoting />} />
          <Route path="/proposal" element={<Proposal />} />
          <Route path="/binding" element={<Binding />} />
          <Route path="/issuance" element={<Issuance />} />
          <Route path="/checking" element={<PolicyChecking />} />
          <Route path="/checking/:id" element={<PolicyChecking />} />
          <Route path="/release" element={<Release />} />
          <Route path="/exceptions" element={<Exceptions />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/validation-rules" element={<ValidationRules />} />
          <Route path="/integrations" element={<Integrations />} />
          <Route path="/carriers" element={<Carriers />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
