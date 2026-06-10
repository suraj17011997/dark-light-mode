import "@/index.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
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
import Binding from "@/pages/Binding";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/pipeline" element={<Pipeline />} />
          <Route path="/policies" element={<Policies />} />
          <Route path="/policies/:id" element={<PolicyDetail />} />
          <Route path="/submissions" element={<Submissions />} />
          <Route path="/market-clearance" element={<MarketClearance />} />
          <Route path="/quoting" element={<Quoting />} />
          <Route path="/binding" element={<Binding />} />
          <Route path="/checking" element={<PolicyChecking />} />
          <Route path="/checking/:id" element={<PolicyChecking />} />
          <Route path="/exceptions" element={<Exceptions />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
