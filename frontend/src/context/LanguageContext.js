
import React, { createContext, useContext, useState } from "react";

const LanguageContext = createContext();

const translations = {
  en: {
    home: "Home",
    dashboard: "Dashboard",
    products: "My Products",
    orders: "Orders",
    earnings: "Earnings",
    profile: "Profile",
    notifications: "Notifications",
    login: "Login",
    register: "Register",
    logout: "Logout",
    welcome: "Welcome Back!",
    totalProducts: "Total Products",
    activeOrders: "Active Orders",
    totalEarnings: "Total Earnings",
    growthRate: "Growth Rate",
    recentOrders: "Recent Orders",
    recentActivities: "Recent Activities",
    addProduct: "Add Product",
    viewOrders: "View Orders",
    search: "Search",
    save: "Save",
    cancel: "Cancel"
  },

  te: {
    home: "హోమ్",
    dashboard: "డ్యాష్‌బోర్డ్",
    products: "నా ఉత్పత్తులు",
    orders: "ఆర్డర్లు",
    earnings: "ఆదాయం",
    profile: "ప్రొఫైల్",
    notifications: "నోటిఫికేషన్లు",
    login: "లాగిన్",
    register: "రిజిస్టర్",
    logout: "లాగ్అవుట్",
    welcome: "స్వాగతం!",
    totalProducts: "మొత్తం ఉత్పత్తులు",
    activeOrders: "యాక్టివ్ ఆర్డర్లు",
    totalEarnings: "మొత్తం ఆదాయం",
    growthRate: "వృద్ధి రేటు",
    recentOrders: "ఇటీవలి ఆర్డర్లు",
    recentActivities: "ఇటీవలి కార్యకలాపాలు",
    addProduct: "ఉత్పత్తిని జోడించండి",
    viewOrders: "ఆర్డర్లను చూడండి",
    search: "వెతకండి",
    save: "సేవ్ చేయండి",
    cancel: "రద్దు చేయండి"
  }
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(
    () => localStorage.getItem("agriLanguage") || "en"
  );

  const changeLanguage = (lang) => {
    setLanguage(lang);
    localStorage.setItem("agriLanguage", lang);
  };

  const t = (key) => translations[language]?.[key] || key;

  return (
    <LanguageContext.Provider
      value={{ language, changeLanguage, t }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
