import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { LanguageProvider, useLanguage } from "./context/LanguageContext";

import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Orders from "./pages/Orders";
import Earnings from "./pages/Earnings";
import Profile from "./pages/Profile";
import Notifications from "./pages/Notifications";
import Market from "./Market/Market";
import Schemes from "./Market/Schemes";
import BuyerDashboard from "./pages/BuyerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Services from "./pages/Services";
import Marketplace from "./pages/Marketplace";
import Weather from "./pages/Weather";
import Delivery from "./pages/Delivery";
import About from "./pages/About";
import OfficerDashboard from "./pages/OfficerDashboard";
import CropReports from "./pages/CropReports";
import Advisories from "./pages/Advisories";
import CropRecommendation from "./pages/CropRecommendation";
import DiseaseDetection from "./pages/DiseaseDetection";
import AgriChatbotPage from "./pages/AgriChatbotPage";
import { getSessionUser } from "./services/api";
import "./styles/FormControls.css";
import "./styles/LanguageToggle.css";
import "./styles/ProfessionalTheme.css";
import "./styles/PageColorThemes.css";

function ProtectedRoute({ roles, children }) {
  const user = getSessionUser();
  if (!user) {
    const loginPath = roles.includes("admin")
      ? "/admin/login"
      : roles.includes("officer")
        ? "/officer/login"
        : "/login";
    return <Navigate to={loginPath} replace />;
  }
  if (!roles.includes(user.role)) {
    const home = user.role === "admin"
      ? "/admin"
      : user.role === "officer"
        ? "/officer"
        : user.role === "buyer"
          ? "/buyer"
          : "/dashboard";
    return <Navigate to={home} replace />;
  }
  return children;
}

function LanguageAwareCropRecommendation() {
  const { language } = useLanguage();
  return <CropRecommendation language={language} />;
}

function LanguageAwareChatbotPage() {
  const { language } = useLanguage();
  return <AgriChatbotPage language={language} />;
}

function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/weather" element={<Weather />} />
          <Route path="/delivery" element={<Delivery />} />
          <Route path="/about" element={<About />} />
          <Route path="/advisories" element={<Advisories />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin/login" element={<Login />} />
          <Route path="/officer/login" element={<Login />} />
          <Route path="/dashboard" element={<ProtectedRoute roles={["farmer"]}><Dashboard /></ProtectedRoute>} />
          <Route path="/officer" element={<ProtectedRoute roles={["officer"]}><OfficerDashboard /></ProtectedRoute>} />
          <Route path="/crop-reports" element={<ProtectedRoute roles={["farmer"]}><CropReports /></ProtectedRoute>} />
          <Route path="/products" element={<ProtectedRoute roles={["farmer"]}><Products /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute roles={["farmer", "buyer"]}><Orders /></ProtectedRoute>} />
          <Route path="/earnings" element={<ProtectedRoute roles={["farmer"]}><Earnings /></ProtectedRoute>} />
          <Route path="/buyer" element={<ProtectedRoute roles={["buyer"]}><BuyerDashboard /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute roles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute roles={["farmer", "buyer", "admin"]}><Profile /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute roles={["farmer", "buyer", "admin"]}><Notifications /></ProtectedRoute>} />
          <Route path="/market" element={<Market />} />
          <Route path="/schemes" element={<Schemes />} />
          <Route path="/crop-recommendation" element={<ProtectedRoute roles={["farmer"]}><LanguageAwareCropRecommendation /></ProtectedRoute>} />
          <Route path="/disease-detection" element={<ProtectedRoute roles={["farmer"]}><DiseaseDetection /></ProtectedRoute>} />
          <Route path="/ai-assistant" element={<ProtectedRoute roles={["farmer"]}><LanguageAwareChatbotPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
