import { useState } from "react";
import { useAppContext } from "../context/AppContext";
import toast from "react-hot-toast";

export default function Pathways() {
  const [amount, setAmount] = useState("");
  const [swapToken, setSwapToken] = useState("DAI");
  const [stakePool, setStakePool] = useState("USDC Pool");
  const [walletA, setWalletA] = useState("");
  const [walletAPercent, setWalletAPercent] = useState("");
  const [walletB, setWalletB] = useState("");
  const [walletBPercent, setWalletBPercent] = useState("");
  const [executedInfo, setExecutedInfo] = useState(null);
  const [isExecuting, setIsExecuting] = useState(false);

  const { balances, updateBalance, logActivity, isBeginnerMode } = useAppContext();

  const totalSplit = Number(walletAPercent) + Number(walletBPercent);

  const executePathway = async () => {
    const amt = parseFloat(amount);

    if (!amt || amt <= 0) return toast.error("Enter a valid amount");
    if ((balances[swapToken] || 0) < amt) return toast.error(`Insufficient ${swapToken} balance`);
    if (!walletA || !walletB || !walletAPercent || !walletBPercent) return toast.error("Fill all fields");
    if (totalSplit !== 100) return toast.error("Total split % must equal 100");

    setIsExecuting(true);

    try {
      // Simulate pathway execution steps
      await new Promise((resolve) => setTimeout(resolve, 3000));

      updateBalance(swapToken, -amt);

      logActivity(
        `Pathway: Swapped + Staked ${amt} ${swapToken} into ${stakePool}, split ${walletAPercent}% → ${walletA.slice(
          0,
          6
        )}..., ${walletBPercent}% → ${walletB.slice(0, 6)}...`
      );

      setExecutedInfo({
        amount: amt,
        swapToken,
        stakePool,
        walletA,
        walletB,
        walletAPercent,
        walletBPercent,
      });

      toast.success("Pathway executed successfully!");
      setAmount("");
      setWalletA("");
      setWalletB("");
      setWalletAPercent("");
      setWalletBPercent("");
      setTimeout(() => setExecutedInfo(null), 8000);
    } catch (error) {
      toast.error("Pathway execution failed");
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
          DeFi Pathway Automation
        </h1>
        <p className="text-gray-400 text-lg">Automate complex DeFi operations with smart workflows</p>
      </div>

      <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 shadow-2xl">
        {/* Beginner Mode Tip */}
        {isBeginnerMode && (
          <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 backdrop-blur-sm rounded-xl p-4 border border-purple-500/30 mb-8">
            <div className="flex items-start gap-3">
              <span className="text-xl mt-0.5">🧭</span>
              <div>
                <h4 className="text-purple-300 font-semibold mb-1">Beginner Guide</h4>
                <p className="text-gray-300 text-sm">
                  Pathways automate complex DeFi workflows. This example swaps tokens, stakes them for yield, 
                  then automatically splits the rewards between two wallets.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Workflow Visualization */}
        <div className="mb-8 p-6 bg-gray-800/60 border border-gray-700/30 rounded-xl">
          <h3 className="text-lg font-semibold text-white mb-6 text-center">Automation Workflow</h3>
          <div className="flex items-center justify-center gap-4 overflow-x-auto pb-2">
            {[
              { icon: "🔄", label: "Swap", desc: "Token Exchange" },
              { icon: "➡️", label: "", desc: "" },
              { icon: "📈", label: "Stake", desc: "Earn Yield" },
              { icon: "➡️", label: "", desc: "" },
              { icon: "💸", label: "Split", desc: "Distribute" }
            ].map((step, index) => (
              <div key={index} className="flex flex-col items-center">
                {step.label && (
                  <>
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-2xl mb-2 shadow-lg">
                      {step.icon}
                    </div>
                    <div className="text-center">
                      <p className="text-white font-semibold text-sm">{step.label}</p>
                      <p className="text-gray-400 text-xs">{step.desc}</p>
                    </div>
                  </>
                )}
                {!step.label && (
                  <div className="text-2xl text-purple-400 mt-6">
                    {step.icon}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Configuration Form */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Step 1: Swap Configuration */}
          <div className="bg-gray-800/60 border border-gray-700/30 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              <span className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm">1</span>
              Swap Configuration
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Token to Swap</label>
                <select
                  className="w-full bg-gray-900/60 border border-gray-600/50 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all duration-200"
                  value={swapToken}
                  onChange={(e) => setSwapToken(e.target.value)}
                  disabled={isExecuting}
                >
                  {["DAI", "ETH", "USDC"].map((token) => (
                    <option key={token} value={token}>{token}</option>
                  ))}
                </select>
                <div className="text-sm text-gray-400 mt-1">
                  Available: <span className="text-white font-medium">{balances[swapToken]?.toFixed(2) || 0} {swapToken}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Amount to Process</label>
                <input
                  type="number"
                  placeholder="0.00"
                  className="w-full bg-gray-900/60 border border-gray-600/50 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all duration-200"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  disabled={isExecuting}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Stake In</label>
                <select
                  className="w-full bg-gray-900/60 border border-gray-600/50 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all duration-200"
                  value={stakePool}
                  onChange={(e) => setStakePool(e.target.value)}
                  disabled={isExecuting}
                >
                  <option>USDC Pool</option>
                  <option>ETH Staking Vault</option>
                  <option>Multi-Asset Pool</option>
                </select>
              </div>
            </div>
          </div>

          {/* Step 2: Split Configuration */}
          <div className="bg-gray-800/60 border border-gray-700/30 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              <span className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center text-white font-bold text-sm">2</span>
              Yield Distribution
              <span className={`ml-auto px-2 py-1 rounded-full text-xs font-semibold ${
                totalSplit === 100 
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" 
                  : totalSplit > 100
                  ? "bg-red-500/20 text-red-400 border border-red-500/30"
                  : "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
              }`}>
                {totalSplit}%
              </span>
            </h3>
            
            <div className="space-y-6">
              {/* Recipient A */}
              <div className="bg-gray-900/60 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                  <div className="w-6 h-6 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 text-xs font-bold">A</div>
                  Recipient A
                </h4>
                <div className="space-y-3">
                  <input
                    className="w-full bg-gray-800/60 border border-gray-600/50 rounded-lg px-4 py-2 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all duration-200"
                    placeholder="Wallet A address (0x...)"
                    value={walletA}
                    onChange={(e) => setWalletA(e.target.value)}
                    disabled={isExecuting}
                  />
                  <div className="relative">
                    <input
                      type="number"
                      className="w-full bg-gray-800/60 border border-gray-600/50 rounded-lg px-4 py-2 pr-8 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all duration-200"
                      placeholder="50"
                      value={walletAPercent}
                      onChange={(e) => setWalletAPercent(e.target.value)}
                      disabled={isExecuting}
                    />
                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">%</span>
                  </div>
                </div>
              </div>

              {/* Recipient B */}
              <div className="bg-gray-900/60 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                  <div className="w-6 h-6 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-400 text-xs font-bold">B</div>
                  Recipient B
                </h4>
                <div className="space-y-3">
                  <input
                    className="w-full bg-gray-800/60 border border-gray-600/50 rounded-lg px-4 py-2 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all duration-200"
                    placeholder="Wallet B address (0x...)"
                    value={walletB}
                    onChange={(e) => setWalletB(e.target.value)}
                    disabled={isExecuting}
                  />
                  <div className="relative">
                    <input
                      type="number"
                      className="w-full bg-gray-800/60 border border-gray-600/50 rounded-lg px-4 py-2 pr-8 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all duration-200"
                      placeholder="50"
                      value={walletBPercent}
                      onChange={(e) => setWalletBPercent(e.target.value)}
                      disabled={isExecuting}
                    />
                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Gas Estimation */}
        <div className="bg-gradient-to-r from-yellow-600/20 to-orange-600/20 border border-yellow-500/30 rounded-xl p-4 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-xl">⛽</span>
              <div>
                <p className="text-sm font-medium text-yellow-300">Estimated Total Gas Fee</p>
                <p className="text-xs text-gray-400">For complete pathway execution</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-yellow-400">$2.19</p>
              <p className="text-xs text-gray-400">Multi-step operation</p>
            </div>
          </div>
        </div>

        {/* Execute Button */}
        <button
          onClick={executePathway}
          disabled={isExecuting || !parseFloat(amount) || !walletA || !walletB || totalSplit !== 100}
          className={`w-full py-4 rounded-xl text-lg font-bold transition-all duration-200 transform ${
            isExecuting || !parseFloat(amount) || !walletA || !walletB || totalSplit !== 100
              ? "bg-gray-700 text-gray-400 cursor-not-allowed"
              : "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg hover:shadow-xl hover:scale-105"
          }`}
        >
          {isExecuting ? (
            <div className="flex items-center justify-center gap-3">
              <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
              Executing Pathway...
            </div>
          ) : (
            "Execute DeFi Pathway"
          )}
        </button>

        {/* Execution Feedback */}
        {executedInfo && (
          <div className="mt-8 bg-gradient-to-r from-emerald-600/20 to-teal-600/20 border border-emerald-500/30 rounded-xl p-6">
            <div className="flex items-start gap-4">
              <div className="bg-emerald-500/20 p-3 rounded-xl">
                <span className="text-2xl">✅</span>
              </div>
              <div className="flex-1">
                <h4 className="text-lg font-bold text-emerald-300 mb-3">Pathway Executed Successfully!</h4>
                <div className="space-y-2 text-sm text-gray-300">
                  <p>✓ Swapped & staked <span className="font-semibold text-white">{executedInfo.amount} {executedInfo.swapToken}</span> into <span className="font-semibold text-emerald-400">{executedInfo.stakePool}</span></p>
                  <p>✓ Configured automatic yield distribution:</p>
                  <div className="ml-4 space-y-1">
                    <p>• {executedInfo.walletAPercent}% → <span className="font-mono text-emerald-400">{executedInfo.walletA.slice(0, 8)}...{executedInfo.walletA.slice(-4)}</span></p>
                    <p>• {executedInfo.walletBPercent}% → <span className="font-mono text-blue-400">{executedInfo.walletB.slice(0, 8)}...{executedInfo.walletB.slice(-4)}</span></p>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-gray-800/60 rounded-lg">
                  <p className="text-xs text-gray-400">
                    💡 Your pathway is now active! Future yields will be automatically distributed according to your configuration.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Additional Info for Beginners */}
        {isBeginnerMode && (
          <div className="mt-8 p-4 bg-gray-800/40 border border-gray-700/30 rounded-xl">
            <h4 className="text-sm font-semibold text-gray-300 mb-2 flex items-center gap-2">
              <span>ℹ️</span>
              Understanding DeFi Pathways
            </h4>
            <ul className="text-xs text-gray-400 space-y-1">
              <li>• Pathways chain multiple DeFi operations together</li>
              <li>• Each step executes automatically in sequence</li>
              <li>• Perfect for complex yield farming strategies</li>
              <li>• Saves time and reduces manual transaction costs</li>
              <li>• Can be customized with different protocols and parameters</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}