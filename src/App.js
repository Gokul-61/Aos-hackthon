import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { useAppContext } from "./context/AppContext";
import Swap from "./pages/Swap";
import Splitter from "./pages/Splitter";
import Pathways from "./pages/Pathways";
import Dashboard from "./pages/Dashboard";
import TaxCalculator from "./pages/TaxCalculator";
import Settings from "./pages/Settings";
import AuthPage from "./pages/AuthPage";
import { Toaster } from "react-hot-toast";

function App() {
  const {
    isBeginnerMode,
    toggleBeginnerMode,
    wallet,
    connectWallet,
    isAuthenticated,
    signOutUser,
  } = useAppContext();

  // If the user is NOT authenticated, display only the AuthPage
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen font-sans bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800 text-white flex items-center justify-center">
        <Toaster 
          position="bottom-center" 
          toastOptions={{
            style: {
              background: '#1f2937',
              color: '#f9fafb',
              border: '1px solid #374151'
            }
          }}
        />
        <AuthPage />
      </div>
    );
  }

  // If the user IS authenticated, display the main application layout
  return (
    <Router>
      <div className="min-h-screen font-sans bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800 text-white">
        {/* Beginner Mode Banner */}
        {isBeginnerMode && (
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white text-sm px-6 py-3 text-center border-b border-blue-500/30 backdrop-blur-sm">
            <div className="flex items-center justify-center gap-2">
              <span className="text-lg">👋</span>
              <span className="font-medium">Welcome to Beginner Mode — we'll guide you through everything.</span>
            </div>
          </div>
        )}

        {/* Enhanced Header */}
        <header className="sticky top-0 z-50 backdrop-blur-xl bg-gray-800/80 border-b border-gray-700/50 shadow-xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              
              {/* Logo/Brand Area */}
              <div className="flex items-center gap-4">
                <div className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  DeFi LEGO
                </div>
              </div>

              {/* Navigation */}
              <nav className="hidden md:flex items-center gap-1">
                {[
                  { to: "/", label: "Dashboard", icon: "📊" },
                  { to: "/swap", label: "Swap", icon: "🔄" },
                  { to: "/split", label: "Splitter", icon: "💸" },
                  { to: "/pathways", label: "Pathways", icon: "⚙️" },
                  { to: "/tax", label: "Tax", icon: "🧾" },
                  { to: "/settings", label: "Settings", icon: "⚙️" }
                ].map(({ to, label, icon }) => (
                  <Link
                    key={to}
                    to={to}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-gray-700/50 transition-all duration-200 group"
                  >
                    <span className="group-hover:scale-110 transition-transform duration-200">{icon}</span>
                    {label}
                  </Link>
                ))}
              </nav>

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                {/* Wallet Button */}
                <button
                  onClick={connectWallet}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-lg text-sm font-medium text-white shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                >
                  <span className="text-xs">🔗</span>
                  {wallet ? `${wallet.slice(0, 6)}...` : "Connect Wallet"}
                </button>

                {/* Beginner Mode Toggle */}
                <button
                  onClick={toggleBeginnerMode}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 transform hover:scale-105 ${
                    isBeginnerMode
                      ? "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg"
                      : "bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white"
                  }`}
                >
                  <span className="text-xs">{isBeginnerMode ? "🔰" : "🧠"}</span>
                  {isBeginnerMode ? "Beginner: ON" : "Advanced"}
                </button>

                {/* Sign Out Button */}
                <button
                  onClick={signOutUser}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 rounded-lg text-sm font-medium text-white shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                >
                  <span className="text-xs">👋</span>
                  Sign Out
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Navigation */}
          <div className="md:hidden border-t border-gray-700/50">
            <nav className="flex overflow-x-auto py-2 px-4 gap-1">
              {[
                { to: "/", label: "Dashboard", icon: "📊" },
                { to: "/swap", label: "Swap", icon: "🔄" },
                { to: "/split", label: "Split", icon: "💸" },
                { to: "/pathways", label: "Paths", icon: "⚙️" },
                { to: "/tax", label: "Tax", icon: "🧾" }
              ].map(({ to, label, icon }) => (
                <Link
                  key={to}
                  to={to}
                  className="flex flex-col items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium text-gray-400 hover:text-white hover:bg-gray-700/50 transition-all duration-200 whitespace-nowrap"
                >
                  <span className="text-sm">{icon}</span>
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        </header>

        {/* Main Content */}
        <main className="relative z-10 px-4 sm:px-6 lg:px-8 py-8">
          <div className="max-w-7xl mx-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/swap" element={<Swap />} />
              <Route path="/split" element={<Splitter />} />
              <Route path="/pathways" element={<Pathways />} />
              <Route path="/tax" element={<TaxCalculator />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </div>
        </main>

        {/* Enhanced Toast Notifications */}
        <Toaster 
          position="bottom-center"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1f2937',
              color: '#f9fafb',
              border: '1px solid #374151',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: '500',
              padding: '12px 16px'
            },
            success: {
              style: {
                border: '1px solid #10b981',
                background: 'linear-gradient(135deg, #1f2937 0%, #065f46 100%)'
              }
            },
            error: {
              style: {
                border: '1px solid #ef4444',
                background: 'linear-gradient(135deg, #1f2937 0%, #7f1d1d 100%)'
              }
            }
          }}
        />
      </div>
    </Router>
  );
}

export default App;