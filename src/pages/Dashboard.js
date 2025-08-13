import { useState, useMemo } from "react";
import { useAppContext } from "../context/AppContext";

const TOKEN_NETWORKS = {
  DAI: "Ethereum",
  USDC: "Ethereum",
  ETH: "Ethereum",
  ATOM: "Cosmos",
  JUNO: "Cosmos",
  BNB: "BSC",
  CAKE: "BSC",
};

const PROTOCOL_YIELDS = {
  USDC: {
    Ethereum: { Aave: '4.5%', Compound: '3.8%' },
    Polygon: { Aave: '6.2%', Uniswap: '5.5%' },
    BSC: { PancakeSwap: '7.0%' }
  },
  DAI: {
    Ethereum: { Aave: '3.9%' },
    Polygon: { Aave: '5.8%' }
  }
};

export default function Dashboard() {
  const { balances, activity } = useAppContext();

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [selectedToken, setSelectedToken] = useState("All");
  const [selectedNetwork, setSelectedNetwork] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [collapseActivity, setCollapseActivity] = useState(true);

  // Mock token prices for estimation
  const tokenPrices = { DAI: 1, USDC: 1, ETH: 3000, ATOM: 8, JUNO: 1.5, BNB: 300, CAKE: 3.5 };

  // Simulated gas prices
  const simulatedGasPrice = useMemo(() => {
    const prices = [1.5, 2.1, 0.8, 3.0, 1.2];
    return prices[Math.floor(Math.random() * prices.length)];
  }, []);

  // Calculate total balance in USD
  const totalBalanceUSD = useMemo(
    () =>
      Object.entries(balances).reduce(
        (sum, [token, amt]) => sum + (tokenPrices[token] || 0) * amt,
        0
      ),
    [balances, tokenPrices]
  );

  // Calculate stablecoin balance for portfolio tips
  const stablecoinBalanceUSD = useMemo(() => {
    const stablecoins = ['DAI', 'USDC'];
    return stablecoins.reduce((sum, token) => {
      const amount = balances[token] || 0;
      return sum + (tokenPrices[token] || 0) * amount;
    }, 0);
  }, [balances, tokenPrices]);

  // Determine if a portfolio tip should be shown
  const showPortfolioTip = useMemo(() => {
    if (totalBalanceUSD > 0) {
      const stablecoinPercentage = (stablecoinBalanceUSD / totalBalanceUSD) * 100;
      return stablecoinPercentage < 10;
    }
    return false;
  }, [stablecoinBalanceUSD, totalBalanceUSD]);

  // Logic for cross-chain suggestion
  const showCrossChainSuggestion = useMemo(() => {
    if ((balances.USDC || 0) > 100 && TOKEN_NETWORKS.USDC === "Ethereum") {
      const bscYield = PROTOCOL_YIELDS.USDC.BSC?.PancakeSwap;
      if (bscYield) {
        return `You have ${(balances.USDC || 0).toFixed(2)} USDC on Ethereum. PancakeSwap on BSC offers ~${bscYield} APY for USDC. Want to bridge and stake?`;
      }
    }
    return null;
  }, [balances]);

  // Filter logic for tokens
  const tokenFilter = (token) => {
    if (selectedToken !== "All" && token !== selectedToken) return false;
    if (selectedNetwork !== "All" && TOKEN_NETWORKS[token] !== selectedNetwork)
      return false;
    if (searchQuery && !token.toLowerCase().includes(searchQuery.toLowerCase()))
      return false;
    return true;
  };

  const filteredBalances = Object.entries(balances).filter(([token]) =>
    tokenFilter(token)
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Page Header */}
      <div className="text-center lg:text-left">
        <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent mb-2">
          Portfolio Overview
        </h1>
        <p className="text-gray-400 text-lg">Manage your DeFi assets with intelligence</p>
      </div>

      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Total Balance Card */}
        <div className="lg:col-span-2 bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 shadow-2xl">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-2">Total Portfolio Value</h2>
              <div className="text-5xl font-bold text-white mb-2">
                ${totalBalanceUSD.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-emerald-400">
                  <span className="text-2xl">📈</span>
                  <span className="text-xl font-bold">6.4% APY</span>
                </div>
                <div className="w-2 h-2 bg-gray-600 rounded-full"></div>
                <span className="text-sm text-gray-400">Annual Percentage Yield</span>
              </div>
            </div>
            <div className="bg-emerald-500/10 p-4 rounded-xl border border-emerald-500/20">
              <span className="text-3xl">💵</span>
            </div>
          </div>
          
          {/* Gas Fee Indicator */}
          <div className="bg-gray-800/60 rounded-xl p-4 border border-gray-700/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-xl">⛽</span>
                <div>
                  <p className="text-sm font-medium text-gray-300">Network Gas Fee</p>
                  <p className="text-xs text-gray-500">Current transaction cost</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-yellow-400">${simulatedGasPrice.toFixed(2)}</p>
                <p className="text-xs text-gray-500">per transaction</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50 shadow-2xl">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <span className="text-xl">⚡</span>
            Quick Actions
          </h3>
          <div className="space-y-3">
            {[
              { label: "Swap Tokens", icon: "🔄", color: "from-blue-600 to-blue-700" },
              { label: "Split Yield", icon: "💸", color: "from-emerald-600 to-emerald-700" },
              { label: "Auto Pathway", icon: "⚙️", color: "from-purple-600 to-purple-700" }
            ].map((action) => (
              <button 
                key={action.label}
                className={`w-full flex items-center gap-3 p-3 bg-gradient-to-r ${action.color} hover:scale-105 rounded-xl text-white text-sm font-medium transition-all duration-200 shadow-lg hover:shadow-xl`}
              >
                <span className="text-lg">{action.icon}</span>
                {action.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Smart Insights & Suggestions */}
      <div className="space-y-4">
        {/* Portfolio Balance Tip */}
        {showPortfolioTip && (
          <div className="bg-gradient-to-r from-yellow-600/20 to-orange-600/20 backdrop-blur-sm rounded-2xl p-6 border border-yellow-500/30 shadow-xl">
            <div className="flex items-start gap-4">
              <div className="bg-yellow-500/20 p-3 rounded-xl">
                <span className="text-2xl">💡</span>
              </div>
              <div className="flex-1">
                <h4 className="text-lg font-bold text-yellow-300 mb-2">Portfolio Optimization Tip</h4>
                <p className="text-gray-300 text-sm leading-relaxed">
                  Your stablecoin allocation is low ({((stablecoinBalanceUSD / totalBalanceUSD) * 100).toFixed(1)}%). 
                  Consider rebalancing for more stability and consistent yields.
                </p>
                <button className="mt-3 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 rounded-lg text-white text-sm font-medium transition-colors duration-200">
                  Rebalance Now
                </button>
              </div>
            </div>
          </div>
        )}

        {/* AI Insights */}
        <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30 shadow-xl">
          <div className="flex items-start gap-4">
            <div className="bg-purple-500/20 p-3 rounded-xl">
              <span className="text-2xl">🤖</span>
            </div>
            <div className="flex-1">
              <h4 className="text-lg font-bold text-purple-300 mb-2">AI-Powered Insights</h4>
              <p className="text-gray-300 text-sm leading-relaxed mb-3">
                Personalized recommendations coming soon! Get intelligent suggestions like 
                "You have 50% in low-yield assets. Consider moving to USDC staking at 7.3%."
              </p>
              <div className="flex items-center gap-2 text-xs text-purple-400">
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                <span>AI analysis in progress...</span>
              </div>
            </div>
          </div>
        </div>

        {/* Cross-Chain Opportunity */}
        {showCrossChainSuggestion && (
          <div className="bg-gradient-to-r from-blue-600/20 to-cyan-600/20 backdrop-blur-sm rounded-2xl p-6 border border-blue-500/30 shadow-xl">
            <div className="flex items-start gap-4">
              <div className="bg-blue-500/20 p-3 rounded-xl">
                <span className="text-2xl">🔗</span>
              </div>
              <div className="flex-1">
                <h4 className="text-lg font-bold text-blue-300 mb-2">Cross-Chain Opportunity</h4>
                <p className="text-gray-300 text-sm leading-relaxed mb-4">{showCrossChainSuggestion}</p>
                <button className="px-6 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 rounded-lg text-white text-sm font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105">
                  Bridge Assets
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Advanced View Toggle */}
      <div className="flex justify-center">
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center gap-3 px-6 py-3 bg-gray-800/60 hover:bg-gray-700/60 rounded-xl text-gray-300 hover:text-white transition-all duration-200 border border-gray-700/50 hover:border-gray-600/50"
        >
          <span className="text-lg">{showAdvanced ? "👁️‍🗨️" : "🔍"}</span>
          <span className="font-medium">{showAdvanced ? "Hide Advanced View" : "Show Advanced View"}</span>
        </button>
      </div>

      {/* Advanced Section */}
      {showAdvanced && (
        <div className="bg-gradient-to-br from-gray-800/40 to-gray-900/40 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 shadow-2xl">
          <h3 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
            <span className="text-2xl">💰</span>
            Token Portfolio Details
          </h3>

          {/* Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Filter by Token</label>
              <select
                className="w-full bg-gray-800/60 border border-gray-600/50 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200"
                value={selectedToken}
                onChange={(e) => setSelectedToken(e.target.value)}
              >
                <option value="All">All Tokens</option>
                {Object.keys(balances).map((token) => (
                  <option key={token} value={token}>{token}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Filter by Network</label>
              <select
                className="w-full bg-gray-800/60 border border-gray-600/50 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200"
                value={selectedNetwork}
                onChange={(e) => setSelectedNetwork(e.target.value)}
              >
                <option value="All">All Networks</option>
                {Array.from(new Set(Object.values(TOKEN_NETWORKS))).map((network) => (
                  <option key={network} value={network}>{network}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Search Token</label>
              <input
                type="text"
                className="w-full bg-gray-800/60 border border-gray-600/50 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200"
                placeholder="Search token..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Token List */}
          {filteredBalances.length > 0 ? (
            <div className="space-y-3">
              {filteredBalances.map(([token, amount]) => (
                <div
                  key={token}
                  className="flex items-center justify-between bg-gray-800/60 border border-gray-700/30 rounded-xl p-6 hover:bg-gray-700/40 transition-all duration-200"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                      {token.slice(0, 2)}
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-white">{token}</h4>
                      <p className="text-sm text-gray-400">{TOKEN_NETWORKS[token] || "N/A"} Network</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-white">
                      {amount.toFixed(2)} {token}
                    </p>
                    <p className="text-sm text-gray-400">
                      ${(amount * tokenPrices[token]).toFixed(2)} USD
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-700/50 rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-3xl text-gray-500">🔍</span>
              </div>
              <p className="text-gray-400 text-lg">No matching tokens found</p>
              <p className="text-gray-500 text-sm">Try adjusting your search criteria</p>
            </div>
          )}
        </div>
      )}

      {/* Activity Log */}
      <div className="bg-gradient-to-br from-gray-800/40 to-gray-900/40 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-white flex items-center gap-3">
            <span className="text-2xl">📝</span>
            Recent Activity
          </h3>
          <button
            onClick={() => setCollapseActivity(!collapseActivity)}
            className="px-4 py-2 bg-gray-700/60 hover:bg-gray-600/60 rounded-lg text-gray-300 hover:text-white text-sm font-medium transition-all duration-200"
          >
            {collapseActivity ? "Expand" : "Collapse"}
          </button>
        </div>

        {!collapseActivity && activity.length > 0 ? (
          <div className="space-y-3">
            {activity.slice(0, 5).map((entry, index) => (
              <div
                key={index}
                className="flex items-center justify-between bg-gray-800/60 border border-gray-700/30 rounded-xl p-4 hover:bg-gray-700/40 transition-all duration-200"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center">
                    <span className="text-blue-400 text-sm">📊</span>
                  </div>
                  <p className="text-gray-300 text-sm">{entry.message}</p>
                </div>
                <p className="text-gray-500 text-xs">
                  {new Date(entry.timestamp).toLocaleTimeString()}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-700/50 rounded-full mx-auto mb-4 flex items-center justify-center">
              <span className="text-2xl text-gray-500">📝</span>
            </div>
            <p className="text-gray-400">
              {activity.length === 0 ? "No activity recorded yet" : "Activity log is collapsed"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}