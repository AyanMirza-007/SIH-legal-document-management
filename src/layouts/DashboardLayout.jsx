import React, { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../components/common/Navbar";
import Sidebar from "../components/common/Sidebar";
import Footer from "../components/common/Footer";
import StepFlowNavigator from "../components/common/StepFlowNavigator";
import { useTheme } from "../context/ThemeContext";

export const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { isDark } = useTheme();

  return (
    <div className="flex min-h-screen workspace-bg text-slate-900 dark:text-slate-100 antialiased transition-colors duration-500">
      {/* Dynamic Animated Ambient Glow Orbs with Framer Motion */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <motion.div
          animate={{
            x: [0, 30, 0],
            y: [0, -25, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className={`absolute -top-40 left-1/4 w-96 h-96 rounded-full blur-[110px] ${
            isDark ? "opacity-25 bg-blue-600" : "opacity-15 bg-blue-400"
          }`}
        />
        <motion.div
          animate={{
            x: [0, -25, 0],
            y: [0, 30, 0],
            scale: [1, 1.08, 1],
          }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className={`absolute top-1/2 -right-20 w-80 h-80 rounded-full blur-[90px] ${
            isDark ? "opacity-15 bg-purple-600" : "opacity-10 bg-purple-400"
          }`}
        />
        <motion.div
          animate={{
            x: [0, 20, 0],
            y: [0, 20, 0],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className={`absolute bottom-0 left-1/3 w-72 h-72 rounded-full blur-[100px] ${
            isDark ? "opacity-15 bg-indigo-600" : "opacity-10 bg-indigo-300"
          }`}
        />
      </div>

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <Navbar onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />
        <StepFlowNavigator />

        <main className="flex-1 p-5 md:p-8 max-w-[1400px] w-full mx-auto relative z-10">

          {/* Subtle workspace dot grid overlay */}
          <div className="pointer-events-none fixed inset-0 z-0 workspace-grid opacity-30 dark:opacity-40" />
          
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 14, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -10, filter: "blur(2px)" }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default DashboardLayout;