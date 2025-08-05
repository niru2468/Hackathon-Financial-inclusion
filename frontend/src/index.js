import React from "react";
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App";
import SummaryPage from "./SummaryPage";
import LoanForm from "./LoanForm";
// import FinancialTip from "./FinancialTips";
import VoicePlanner from "./VoicePlanner";
import SchemeExplainer from "./SchemeExplainer";
import Navbar from "./Navbar";

// new paths
import CaptureAadhar from './components/CaptureAadhar';
import MyMoneyBioChatbot from './components/MyMoneyBioChatbot';
import NotFound from './components/NotFound';
import SuccessPage from "./components/SuccessPage";
import Welcome from './components/Welcome';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/summary" element={<SummaryPage />} />
        <Route path="/loanschemes" element={<LoanForm />} />
        {/* <Route path="/financial-tip" element={<FinancialTip />} /> */}
        <Route path="/planner" element={<VoicePlanner />} />
        <Route path="/scheme-explainer" element={<SchemeExplainer />} />

        {/* new paths */}
        <Route path="/" element={<Welcome />} />
        <Route path='/document-upload' element={<CaptureAadhar />} />
        <Route path='/mymoneybiochatbot' element={<MyMoneyBioChatbot />} />
        {/* <Route path="/chatbot" element={<ChatBot />} /> */}
        <Route path="/success" element={<SuccessPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
