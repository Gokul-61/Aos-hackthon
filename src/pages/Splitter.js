import { useState, useMemo } from "react";
import { useAppContext } from "../context/AppContext";
import toast from "react-hot-toast";

export default function Splitter() {
  const [entries, setEntries] = useState([{ address: "", percent: "" }]);
  const [token, setToken] = useState("USDC");
  const [amount, setAmount] = useState("");
  const [isSplitting, setIsSplitting] = useState(false);
  const [transactionStatus, setTransactionStatus] = useState(null);

  const { balances, updateBalance, logActivity, isBeginnerMode } = useAppContext();

  // Simulate gas fee for splitter operation
  const simulatedGasFee = useMemo(() => {
    const baseFee = (token === "ETH" ? 2.5 : 1.0);
    const recipientFee = entries.length * 0.2;
    return baseFee + recipientFee + Math.random() * 0.5;
  }, [entries.length, token]);

  const totalPercent = useMemo(() => {
    return entries.reduce((sum, e) => sum + (Number(e.percent) || 0), 0);
  }, [entries]);

  const handleChange = (index, field, value) => {
    const updated = [...entries];
    updated[index][field] = value;
    setEntries(updated);
  };

  const handleAdd = () => {
    setEntries([...entries, { address: "", percent: "" }]);
  };

  const handleRemove = (index) => {
    if (entries.length > 1) {
      const updated = entries.filter((_, i) => i !== index);
      setEntries(updated);
    }
  };

  const handleSubmit = async () => {
    const amt = parseFloat(amount);

    // Input validations
    if (!amt || amt <= 0) {
      toast.error("Enter a valid amount to distribute.");
      setTransactionStatus("Error: Invalid amount. ❌");
      return;
    }
    if ((balances[token] || 0) < amt) {
      toast.error(`Insufficient ${token} balance.`);
      setTransactionStatus("Error: Insufficient balance. ❌");
      return;
    }
    if (totalPercent !== 100) {
      toast.error("Total % for recipients must equal 100.");
      setTransactionStatus("Error: Recipient percentages must sum to 100%. ❌");
      return;
    }
    if (entries.some((e) => !e.address || !e.percent)) {
      toast.error("Please fill all recipient fields.");
      setTransactionStatus("Error: Missing recipient details. ❌");
      return;
    }

    setIsSplitting(true);
    setTransactionStatus("Splitting yield in progress...");

    try {
      await new Promise((resolve) => setTimeout(resolve, 2500));

      const simulationFailed = Math.random() < 0.15;
      if (simulationFailed) {
        throw new Error("Simulated network error or invalid recipient.");
      }

      updateBalance(token, -amt);

      const recipientSummary = entries
        .map((e) => `${e.percent}% to ${e.address.slice(0, 6)}...`)
        .join(", ");
      logActivity(`Split ${amt} ${token} → ${recipientSummary}`);

      setTransactionStatus(`Yield of ${amt} ${token} split successfully! ✅`);
      toast.success(`Yield of ${amt} ${token} split successfully!`);

      setAmount("");
      setEntries([{ address: "", percent: "" }]);
    } catch (error) {
      console.error("Yield split failed:", error);
      setTransactionStatus(`Yield split failed: ${error.message || "Unknown error"}. ❌`);
      toast.error(`Yield split failed: ${error.message}`);
    } finally {
      setIsSplitting(false);
      setTimeout(() => setTransactionStatus(null), 7000);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Page Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent mb-2">
          Yield Splitter
        </h1>
        <p className="text-gray-400 text-lg">Distribute your yield across multiple recipients automatically</p>
      </div>

      <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 shadow-2xl">
        {/* Beginner Mode Tip */}
        {isBeginnerMode && (
          <div className="bg-gradient-to-r from-emerald-600/20 to-teal-600/20 backdrop-blur-sm rounded-xl p-4 border border-emerald-500/30 mb-8">
            <div className="flex items-start gap-3">
              <span className="text-xl mt-0.5">🧭</span>
              <div>
                <h4 className="text-emerald-300 font-semibold mb-1">Beginner Guide</h4>
                <p className="text-gray-300 text-sm">
                  Use this to automatically split your yield earnings across multiple wallets based on percentage shares. 
                  Perfect for team payouts or diversified distributions.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Token and Amount Selection */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Token Selector */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 uppercase tracking-wide mb-3">
              Token to Split
            </label>
            <div className="bg-gray-800/60 border border-gray-600/50 rounded-xl p-4">
              <select
                className="w-full bg-transparent text-xl font-bold text-white focus:outline-none cursor-pointer"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                disabled={isSplitting}
              >
                <option value="DAI" className="bg-gray-800">DAI</option>
                <option value="USDC" className="bg-gray-800">USDC</option>
                <option value="ETH" className="bg-gray-800">ETH</option>
              </select>
              <div className="text-sm text-gray-400 mt-2">
                Available: <span className="text-white font-medium">{balances[token]?.toFixed(2) || 0} {token}</span>
              </div>
            </div>
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 uppercase tracking-wide mb-3">
              Amount to Distribute
            </label>
            <div className="bg-gray-800/60 border border-gray-600/50 rounded-xl p-4">
              <input
                type="number"
                placeholder="0.00"
                className="w-full bg-transparent text-xl font-bold text-white placeholder-gray-500 focus:outline-none"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={isSplitting}
              />
              <div className="text-sm text-gray-400 mt-2">
                Total amount to split among recipients
              </div>
            </div>
          </div>
        </div>

        {/* Recipients Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-xl">👥</span>
              Recipients
              <span className={`ml-2 px-2 py-1 rounded-full text-xs font-semibold ${
                totalPercent === 100 
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" 
                  : totalPercent > 100
                  ? "bg-red-500/20 text-red-400 border border-red-500/30"
                  : "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
              }`}>
                {totalPercent}% Total
              </span>
            </h3>
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 rounded-lg text-white text-sm font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
              disabled={isSplitting}
            >
              <span className="text-lg">+</span>
              Add Recipient
            </button>
          </div>

          <div className="space-y-4">
            {entries.map((entry, index) => (
              <div
                key={index}
                className="bg-gray-800/60 border border-gray-700/30 rounded-xl p-6 hover:bg-gray-700/40 transition-all duration-200"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                      {index + 1}
                    </div>
                    <span className="text-gray-300 font-medium">Recipient {index + 1}</span>
                  </div>
                  {entries.length > 1 && (
                    <button
                      onClick={() => handleRemove(index)}
                      className="text-gray-400 hover:text-red-400 p-2 rounded-lg hover:bg-red-500/10 transition-all duration-200"
                      disabled={isSplitting}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                  <div className="lg:col-span-3">
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">
                      Wallet Address
                    </label>
                    <input
                      type="text"
                      placeholder="0x..."
                      className="w-full bg-gray-900/60 border border-gray-600/50 rounded-lg px-4 py-3 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all duration-200"
                      value={entry.address}
                      onChange={(e) => handleChange(index, "address", e.target.value)}
                      disabled={isSplitting}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">
                      Percentage
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        placeholder="0"
                        min="0"
                        max="100"
                        className="w-full bg-gray-900/60 border border-gray-600/50 rounded-lg px-4 py-3 pr-8 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all duration-200"
                        value={entry.percent}
                        onChange={(e) => handleChange(index, "percent", e.target.value)}
                        disabled={isSplitting}
                      />
                      <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">%</span>
                    </div>
                  </div>
                </div>

                {/* Preview Amount */}
                {parseFloat(amount) > 0 && parseFloat(entry.percent) > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-700/30">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">This recipient will receive:</span>
                      <span className="text-emerald-400 font-semibold">
                        {((parseFloat(amount) * parseFloat(entry.percent)) / 100).toFixed(4)} {token}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Gas Fee Estimation */}
        <div className="bg-gradient-to-r from-yellow-600/20 to-orange-600/20 border border-yellow-500/30 rounded-xl p-4 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-xl">⛽</span>
              <div>
                <p className="text-sm font-medium text-yellow-300">Estimated Gas Fee</p>
                <p className="text-xs text-gray-400">{entries.length} recipient{entries.length !== 1 ? 's' : ''}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-yellow-400">${simulatedGasFee.toFixed(2)}</p>
              <p className="text-xs text-gray-400">Total cost</p>
            </div>
          </div>
        </div>

        {/* Split Button */}
        <button
          onClick={handleSubmit}
          disabled={isSplitting || !parseFloat(amount) || totalPercent !== 100 || entries.some(e => !e.address || !e.percent)}
          className={`w-full py-4 rounded-xl text-lg font-bold transition-all duration-200 transform ${
            isSplitting || !parseFloat(amount) || totalPercent !== 100 || entries.some(e => !e.address || !e.percent)
              ? "bg-gray-700 text-gray-400 cursor-not-allowed"
              : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg hover:shadow-xl hover:scale-105"
          }`}
        >
          {isSplitting ? (
            <div className="flex items-center justify-center gap-3">
              <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
              Distributing Yield...
            </div>
          ) : (
            `Distribute ${parseFloat(amount) || 0} ${token} to ${entries.length} Recipient${entries.length !== 1 ? 's' : ''}`
          )}
        </button>

        {/* Transaction Status */}
        {transactionStatus && (
          <div className={`mt-6 p-4 rounded-xl border ${
            transactionStatus.includes("successfully") 
              ? "bg-emerald-600/20 border-emerald-500/30 text-emerald-300" 
              : transactionStatus.includes("Error") || transactionStatus.includes("failed")
              ? "bg-red-600/20 border-red-500/30 text-red-300"
              : "bg-blue-600/20 border-blue-500/30 text-blue-300"
          }`}>
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full ${
                transactionStatus.includes("successfully") 
                  ? "bg-emerald-400" 
                  : transactionStatus.includes("Error") || transactionStatus.includes("failed")
                  ? "bg-red-400"
                  : "bg-blue-400 animate-pulse"
              }`}></div>
              <span className="font-medium text-sm">{transactionStatus}</span>
            </div>
          </div>
        )}

        {/* Summary Preview */}
        {parseFloat(amount) > 0 && entries.some(e => e.address && e.percent) && (
          <div className="mt-8 bg-gray-800/40 border border-gray-700/30 rounded-xl p-6">
            <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <span className="text-xl">📊</span>
              Distribution Preview
            </h4>
            <div className="space-y-3">
              {entries
                .filter(e => e.address && e.percent)
                .map((entry, index) => (
                  <div key={index} className="flex items-center justify-between py-2 border-b border-gray-700/30 last:border-b-0">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 text-xs font-bold">
                        {index + 1}
                      </div>
                      <span className="text-gray-300 font-mono text-sm">
                        {entry.address.slice(0, 6)}...{entry.address.slice(-4)}
                      </span>
                      <span className="text-emerald-400 text-sm font-semibold">
                        {entry.percent}%
                      </span>
                    </div>
                    <span className="text-white font-bold">
                      {((parseFloat(amount) * parseFloat(entry.percent)) / 100).toFixed(4)} {token}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Additional Info for Beginners */}
        {isBeginnerMode && (
          <div className="mt-8 p-4 bg-gray-800/40 border border-gray-700/30 rounded-xl">
            <h4 className="text-sm font-semibold text-gray-300 mb-2 flex items-center gap-2">
              <span>ℹ️</span>
              How Yield Splitting Works
            </h4>
            <ul className="text-xs text-gray-400 space-y-1">
              <li>• Automatically distribute tokens to multiple addresses</li>
              <li>• Percentages must total exactly 100%</li>
              <li>• Gas fees increase with more recipients</li>
              <li>• Perfect for team payments or profit sharing</li>
              <li>• All transactions are executed simultaneously</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}