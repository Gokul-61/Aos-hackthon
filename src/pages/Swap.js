import { useState, useMemo } from "react";
import { useAppContext } from "../context/AppContext";
import toast from "react-hot-toast";

export default function Swap() {
  const [fromToken, setFromToken] = useState("DAI");
  const [toToken, setToToken] = useState("USDC");
  const [amount, setAmount] = useState("");
  const [isSwapping, setIsSwapping] = useState(false);
  const [transactionStatus, setTransactionStatus] = useState(null);

  const {
    balances,
    updateBalance,
    logActivity,
    isBeginnerMode,
  } = useAppContext();

  const tokens = ["DAI", "USDC", "ETH"];

  // Mock exchange rates
  const exchangeRates = useMemo(() => ({
    DAI_USDC: 1,
    USDC_DAI: 1,
    ETH_USDC: 3000,
    USDC_ETH: 1 / 3000,
    ETH_DAI: 3000,
    DAI_ETH: 1 / 3000,
  }), []);

  // Calculate estimated received amount
  const estimatedReceived = useMemo(() => {
    if (!amount || isNaN(parseFloat(amount))) return 0;
    const rateKey = `${fromToken}_${toToken}`;
    const rate = exchangeRates[rateKey];
    return rate ? parseFloat(amount) * rate : 0;
  }, [amount, fromToken, toToken, exchangeRates]);

  // Simulate gas fees and potential yield
  const simulatedGasFee = useMemo(() => {
    if (!amount || parseFloat(amount) <= 0) return 0;
    if (fromToken === "ETH" || toToken === "ETH") return 5.0 + Math.random() * 2;
    return 1.0 + Math.random() * 0.5;
  }, [amount, fromToken, toToken]);

  const simulatedYieldImpact = useMemo(() => {
    if (!amount || parseFloat(amount) <= 0) return 0;
    if (toToken === "USDC" || toToken === "DAI") {
      const yieldAmt = estimatedReceived * 0.0001;
      return yieldAmt.toFixed(4);
    }
    return 0;
  }, [amount, toToken, estimatedReceived]);

  const handleSwap = async () => {
    const amt = parseFloat(amount);

    // Input validations
    if (!amt || amt <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    if (fromToken === toToken) {
      toast.error("Select different tokens");
      return;
    }
    if ((balances[fromToken] || 0) < amt) {
      toast.error(`Insufficient ${fromToken} balance`);
      return;
    }

    setIsSwapping(true);
    setTransactionStatus("Swapping in progress...");

    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const isGasTooHigh = Math.random() < 0.2;
      if (isGasTooHigh && simulatedGasFee > 3) {
        setTransactionStatus("Gas fee too high, consider trying again later. ❌");
        toast.error("Gas too high, transaction failed.");
        setIsSwapping(false);
        return;
      }

      updateBalance(fromToken, -amt);
      updateBalance(toToken, estimatedReceived);
      logActivity(`Swapped ${amt} ${fromToken} → ${estimatedReceived.toFixed(2)} ${toToken}`);

      setTransactionStatus(`Swap complete! Received ${estimatedReceived.toFixed(2)} ${toToken}. ✅`);
      toast.success(`Swapped ${amt} ${fromToken} → ${estimatedReceived.toFixed(2)} ${toToken}`);

      setAmount("");
    } catch (error) {
      console.error("Swap failed:", error);
      setTransactionStatus("Swap failed. Please try again. ❌");
      toast.error("Swap failed!");
    } finally {
      setIsSwapping(false);
      setTimeout(() => setTransactionStatus(null), 5000);
    }
  };

  const swapTokens = () => {
    const temp = fromToken;
    setFromToken(toToken);
    setToToken(temp);
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Page Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent mb-2">
          Token Swap
        </h1>
        <p className="text-gray-400 text-lg">Exchange your tokens at the best rates</p>
      </div>

      <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 shadow-2xl">
        {/* Beginner Mode Tip */}
        {isBeginnerMode && (
          <div className="bg-gradient-to-r from-blue-600/20 to-cyan-600/20 backdrop-blur-sm rounded-xl p-4 border border-blue-500/30 mb-8">
            <div className="flex items-start gap-3">
              <span className="text-xl mt-0.5">🧭</span>
              <div>
                <h4 className="text-blue-300 font-semibold mb-1">Beginner Guide</h4>
                <p className="text-gray-300 text-sm">
                  Choose which token you want to swap from and to, then enter an amount. 
                  We'll show you the best exchange rate automatically.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* From Token Section */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-semibold text-gray-300 uppercase tracking-wide">From</label>
            <div className="text-sm text-gray-400">
              Balance: <span className="text-white font-medium">{balances[fromToken]?.toFixed(2) || 0} {fromToken}</span>
            </div>
          </div>
          
          <div className="bg-gray-800/60 border border-gray-600/50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1 mr-4">
                <input
                  type="number"
                  placeholder="0.00"
                  className="w-full bg-transparent text-2xl font-bold text-white placeholder-gray-500 focus:outline-none"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
              <select
                className="bg-gray-700 border border-gray-600 rounded-xl px-4 py-2 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all duration-200"
                value={fromToken}
                onChange={(e) => setFromToken(e.target.value)}
              >
                {tokens.map((token) => (
                  <option key={token} value={token}>
                    {token}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Swap Direction Button */}
        <div className="flex justify-center mb-6">
          <button
            onClick={swapTokens}
            className="bg-gray-700 hover:bg-gray-600 border border-gray-600 rounded-full p-3 transition-all duration-200 transform hover:scale-110 group"
          >
            <svg className="w-5 h-5 text-gray-300 group-hover:text-white transform group-hover:rotate-180 transition-all duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
            </svg>
          </button>
        </div>

        {/* To Token Section */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-semibold text-gray-300 uppercase tracking-wide">To</label>
            <div className="text-sm text-gray-400">
              Balance: <span className="text-white font-medium">{balances[toToken]?.toFixed(2) || 0} {toToken}</span>
            </div>
          </div>
          
          <div className="bg-gray-800/60 border border-gray-600/50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1 mr-4">
                <div className="text-2xl font-bold text-gray-400">
                  {parseFloat(amount) > 0 ? `~${estimatedReceived.toFixed(4)}` : '0.00'}
                </div>
              </div>
              <select
                className="bg-gray-700 border border-gray-600 rounded-xl px-4 py-2 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all duration-200"
                value={toToken}
                onChange={(e) => setToToken(e.target.value)}
              >
                {tokens.map((token) => (
                  <option key={token} value={token}>
                    {token}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Exchange Rate Info */}
        {parseFloat(amount) > 0 && (
          <div className="bg-gray-800/60 border border-gray-700/30 rounded-xl p-4 mb-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-400">You'll receive</span>
              <span className="text-lg font-bold text-emerald-400">
                ~{estimatedReceived.toFixed(4)} {toToken}
              </span>
            </div>
            
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-400">Exchange Rate</span>
              <span className="text-gray-300">
                1 {fromToken} = {(estimatedReceived / parseFloat(amount)).toFixed(6)} {toToken}
              </span>
            </div>
          </div>
        )}

        {/* Gas Fee & Yield Estimator */}
        {parseFloat(amount) > 0 && (
          <div className="bg-gradient-to-r from-yellow-600/20 to-orange-600/20 border border-yellow-500/30 rounded-xl p-4 mb-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xl">⛽</span>
                <span className="text-sm font-medium text-yellow-300">Estimated Gas Fee</span>
              </div>
              <span className="text-lg font-bold text-yellow-400">
                ~${simulatedGasFee.toFixed(2)}
              </span>
            </div>
            
            {simulatedGasFee > 3 && (
              <div className="flex items-start gap-2 mt-3">
                <span className="text-red-400 text-sm">⚠️</span>
                <p className="text-red-300 text-xs">
                  High gas detected! Consider swapping during off-peak hours (late night) for lower fees.
                </p>
              </div>
            )}
            
            {simulatedYieldImpact > 0 && (
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-yellow-500/20">
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400">💰</span>
                  <span className="text-sm text-emerald-300">Potential Yield Opportunity</span>
                </div>
                <span className="text-sm font-semibold text-emerald-400">
                  ~{simulatedYieldImpact} {toToken}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Swap Button */}
        <button
          onClick={handleSwap}
          disabled={isSwapping || !parseFloat(amount) || fromToken === toToken}
          className={`w-full py-4 rounded-xl text-lg font-bold transition-all duration-200 transform ${
            isSwapping || !parseFloat(amount) || fromToken === toToken
              ? "bg-gray-700 text-gray-400 cursor-not-allowed"
              : "bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white shadow-lg hover:shadow-xl hover:scale-105"
          }`}
        >
          {isSwapping ? (
            <div className="flex items-center justify-center gap-3">
              <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
              Swapping...
            </div>
          ) : (
            `Swap ${fromToken} for ${toToken}`
          )}
        </button>

        {/* Transaction Status */}
        {transactionStatus && (
          <div className={`mt-6 p-4 rounded-xl border ${
            transactionStatus.includes("complete") 
              ? "bg-emerald-600/20 border-emerald-500/30 text-emerald-300" 
              : transactionStatus.includes("failed") || transactionStatus.includes("Gas too high")
              ? "bg-red-600/20 border-red-500/30 text-red-300"
              : "bg-blue-600/20 border-blue-500/30 text-blue-300"
          }`}>
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full ${
                transactionStatus.includes("complete") 
                  ? "bg-emerald-400" 
                  : transactionStatus.includes("failed")
                  ? "bg-red-400"
                  : "bg-blue-400 animate-pulse"
              }`}></div>
              <span className="font-medium text-sm">{transactionStatus}</span>
            </div>
          </div>
        )}

        {/* Additional Info for Beginners */}
        {isBeginnerMode && (
          <div className="mt-6 p-4 bg-gray-800/40 border border-gray-700/30 rounded-xl">
            <h4 className="text-sm font-semibold text-gray-300 mb-2 flex items-center gap-2">
              <span>ℹ️</span>
              How Token Swaps Work
            </h4>
            <ul className="text-xs text-gray-400 space-y-1">
              <li>• Exchange rates are determined by liquidity pools</li>
              <li>• Gas fees vary based on network congestion</li>
              <li>• Large swaps may have price impact (slippage)</li>
              <li>• Always verify the receiving amount before confirming</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}