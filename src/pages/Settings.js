import React from "react";
import { useAppContext } from "../context/AppContext";

export default function Settings() {
  const { 
    isBeginnerMode, 
    toggleBeginnerMode, 
    activity, // Needed for mock data export
    wallet, // Get wallet state to conditionally enable/disable disconnect button
    connectWallet, // Also get connectWallet to offer reconnect option
    disconnectWallet // Get the new disconnectWallet function
  } = useAppContext(); 

  // Function to simulate data export
  const handleExportTaxData = () => {
    // Using alert for now as per previous code, but toast is generally preferred for better UX
    alert("Tax data export initiated! (Check your downloads for a JSON file based on your activity log).");
    const dataToExport = JSON.stringify(activity, null, 2);
    const filename = `defi_tax_data_${new Date().getFullYear()}.json`;
    const blob = new Blob([dataToExport], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 p-4 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Page Header */}
        <div className="text-center lg:text-left">
          <h1 className="text-3xl lg:text-4xl font-bold text-white mb-3 tracking-tight">
            ⚙️ Settings
          </h1>
          <p className="text-lg text-gray-400">
            Customize your DeFi LEGO experience and manage your data
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Beginner Mode Settings */}
          <div className="bg-gray-800/90 backdrop-blur-sm border border-gray-700/50 rounded-2xl shadow-2xl shadow-black/20 p-6 lg:p-8 hover:shadow-3xl hover:shadow-black/25 transition-all duration-300">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-orange-600/20 to-yellow-600/20 rounded-xl flex items-center justify-center mr-4">
                <span className="text-2xl">🧭</span>
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-white mb-1">
                  Beginner Mode
                </h2>
                <p className="text-sm text-gray-400">
                  Helpful guidance for new users
                </p>
              </div>
            </div>

            <div className="bg-gray-700/50 backdrop-blur-sm border border-gray-600/30 rounded-xl p-5 mb-6">
              <p className="text-gray-300 leading-relaxed mb-4">
                Enable helpful tips and simplified explanations throughout the dashboard. 
                Perfect for users new to DeFi or those who want extra guidance.
              </p>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${isBeginnerMode ? 'bg-green-400 shadow-lg shadow-green-400/30' : 'bg-gray-500'}`}></div>
                  <span className="text-lg font-medium text-white">
                    {isBeginnerMode ? "Currently Active" : "Currently Inactive"}
                  </span>
                </div>
                
                <button
                  onClick={toggleBeginnerMode}
                  className={`px-6 py-3 rounded-xl font-semibold text-white shadow-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 min-h-[44px] ${
                    isBeginnerMode 
                      ? "bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 shadow-red-600/25 hover:shadow-xl hover:shadow-red-600/30 focus:ring-red-500/50" 
                      : "bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 shadow-green-600/25 hover:shadow-xl hover:shadow-green-600/30 focus:ring-green-500/50"
                  }`}
                >
                  {isBeginnerMode ? "Turn Off" : "Turn On"}
                </button>
              </div>
            </div>

            {isBeginnerMode && (
              <div className="bg-gradient-to-r from-green-600/10 to-emerald-600/10 border border-green-500/20 rounded-xl p-4 shadow-lg shadow-green-600/5">
                <p className="text-sm text-green-300 font-medium">
                  ✨ Beginner mode is active! You'll see helpful tooltips and explanations throughout the app.
                </p>
              </div>
            )}
          </div>

          {/* Data Export Settings */}
          <div className="bg-gray-800/90 backdrop-blur-sm border border-gray-700/50 rounded-2xl shadow-2xl shadow-black/20 p-6 lg:p-8 hover:shadow-3xl hover:shadow-black/25 transition-all duration-300">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-xl flex items-center justify-center mr-4">
                <span className="text-2xl">💾</span>
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-white mb-1">
                  Data Export
                </h2>
                <p className="text-sm text-gray-400">
                  Export your trading history
                </p>
              </div>
            </div>

            <div className="bg-gray-700/50 backdrop-blur-sm border border-gray-600/30 rounded-xl p-5 mb-6">
              <p className="text-gray-300 leading-relaxed mb-6">
                Export your complete activity log for tax purposes, record keeping, 
                or analysis in external tools. Data includes all transactions, swaps, 
                and portfolio changes.
              </p>
              
              <button
                onClick={handleExportTaxData}
                className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-semibold shadow-lg shadow-blue-600/25 hover:shadow-xl hover:shadow-blue-600/30 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:ring-offset-2 focus:ring-offset-gray-900 min-h-[44px]"
              >
                <span className="flex items-center justify-center space-x-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>Export Activity Log (JSON)</span>
                </span>
              </button>
            </div>

            <div className="bg-gradient-to-r from-orange-600/10 to-yellow-600/10 border border-orange-500/20 rounded-xl p-4 shadow-lg shadow-orange-600/5">
              <div className="flex items-start space-x-3">
                <div className="w-5 h-5 text-orange-400 mt-0.5">
                  <svg fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-orange-300 font-medium mb-1">
                    Important Note
                  </p>
                  <p className="text-xs text-orange-400">
                    This exports your simulated activity data in JSON format. In a production environment, 
                    this would include real transaction data formatted for tax reporting tools.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Wallet Management Settings - Now Functional Disconnect */}
        <div className="bg-gray-800/90 backdrop-blur-sm border border-gray-700/50 rounded-2xl shadow-2xl shadow-black/20 p-6 lg:p-8 hover:shadow-3xl hover:shadow-black/25 transition-all duration-300">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-gradient-to-r from-teal-600/20 to-cyan-600/20 rounded-xl flex items-center justify-center mr-4">
              <span className="text-2xl">🔗</span>
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-white mb-1">
                Wallet Management
              </h2>
              <p className="text-sm text-gray-400">
                Connect or disconnect your MetaMask wallet.
              </p>
            </div>
          </div>

          <div className="bg-gray-700/50 backdrop-blur-sm border border-gray-600/30 rounded-xl p-5">
            {wallet ? (
              <div className="flex items-center justify-between">
                <span className="text-lg font-medium text-white">
                  Connected: {wallet.slice(0, 6)}...{wallet.slice(-4)}
                </span>
                <button
                  onClick={disconnectWallet} // Call the disconnectWallet function
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white font-semibold shadow-lg shadow-red-600/25 hover:shadow-xl hover:shadow-red-600/30 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:ring-offset-2 focus:ring-offset-gray-900 min-h-[44px]"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <span className="text-lg font-medium text-gray-300">
                  Wallet Status: Disconnected
                </span>
                <button
                  onClick={connectWallet} // Re-use existing connectWallet
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-semibold shadow-lg shadow-blue-600/25 hover:shadow-xl hover:shadow-blue-600/30 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:ring-offset-2 focus:ring-offset-gray-900 min-h-[44px]"
                >
                  Connect Wallet
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Additional Settings Sections (Placeholders) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/30 rounded-2xl p-6 opacity-60">
            <div className="text-center">
              <div className="w-12 h-12 bg-gray-700/50 rounded-xl flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🔧</span>
              </div>
              <h3 className="text-lg font-medium text-gray-300 mb-2">More Settings</h3>
              <p className="text-sm text-gray-500">Additional customization options coming soon</p>
            </div>
          </div>

          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/30 rounded-2xl p-6 opacity-60">
            <div className="text-center">
              <div className="w-12 h-12 bg-gray-700/50 rounded-xl flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📊</span>
              </div>
              <h3 className="text-lg font-medium text-gray-300 mb-2">Analytics</h3>
              <p className="text-sm text-gray-500">Advanced analytics preferences coming soon</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
