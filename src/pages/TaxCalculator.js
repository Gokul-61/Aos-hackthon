import React, { useState, useMemo } from "react";
import { useAppContext } from "../context/AppContext";

export default function TaxCalculator() {
  const { activity, tokenPrices } = useAppContext();

  // Mock tax rates
  const TAX_RATES = {
    YIELD_FARMING_INCOME: 0.15,
    CAPITAL_GAINS_SHORT_TERM: 0.30,
    CAPITAL_GAINS_LONG_TERM: 0.15,
  };

  const [filterByYear, setFilterByYear] = useState('All');
  const [selectedTab, setSelectedTab] = useState('overview');

  // Simulate historical prices for capital gains calculation
  const getHistoricalPrice = (token, timestamp) => {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    if (token === 'ETH') {
      if (year < new Date().getFullYear()) {
        return (tokenPrices.ETH || 3000) * 0.9;
      }
    }
    return tokenPrices[token] || 1;
  };

  const calculateTaxes = useMemo(() => {
    let yieldFarmingIncome = 0;
    let shortTermCapitalGains = 0;
    let longTermCapitalGains = 0;
    const transactions = [];

    const filteredActivity = activity.filter(entry => {
      if (filterByYear === 'All') return true;
      return new Date(entry.timestamp).getFullYear().toString() === filterByYear;
    });

    filteredActivity.forEach((entry) => {
      // Yield Farming Income
      if (entry.message.includes("Yield split")) {
        const match = entry.message.match(/Split (\d+\.?\d*) (\w+) →/);
        if (match) {
          const amount = parseFloat(match[1]);
          const token = match[2];
          const usdValue = amount * getHistoricalPrice(token, entry.timestamp);
          yieldFarmingIncome += usdValue;
          transactions.push({
            type: "Yield Income",
            description: entry.message,
            amount: usdValue,
            taxableEvent: "Income",
            timestamp: entry.timestamp,
          });
        }
      }

      // Capital Gains
      if (entry.message.includes("Swapped")) {
        const match = entry.message.match(/Swapped (\d+\.?\d*) (\w+) → (\d+\.?\d*) (\w+)/);
        if (match) {
          const fromAmount = parseFloat(match[1]);
          const fromToken = match[2];
          const toAmount = parseFloat(match[3]);
          const toToken = match[4];

          const costBasis = fromAmount * getHistoricalPrice(fromToken, entry.timestamp);
          const proceeds = toAmount * getHistoricalPrice(toToken, entry.timestamp);
          const gainLoss = proceeds - costBasis;

          shortTermCapitalGains += gainLoss;
          transactions.push({
            type: "Swap Gain/Loss",
            description: entry.message,
            amount: gainLoss,
            taxableEvent: gainLoss >= 0 ? "Short-Term Capital Gain" : "Short-Term Capital Loss",
            timestamp: entry.timestamp,
          });
        }
      }
    });

    const totalEstimatedTax =
      (yieldFarmingIncome * TAX_RATES.YIELD_FARMING_INCOME) +
      (Math.max(0, shortTermCapitalGains) * TAX_RATES.CAPITAL_GAINS_SHORT_TERM) +
      (Math.max(0, longTermCapitalGains) * TAX_RATES.CAPITAL_GAINS_LONG_TERM);

    return {
      yieldFarmingIncome,
      shortTermCapitalGains,
      longTermCapitalGains,
      totalEstimatedTax,
      transactions,
    };
  }, [activity, filterByYear, tokenPrices]);

  const availableYears = useMemo(() => {
    const years = new Set();
    activity.forEach(entry => years.add(new Date(entry.timestamp).getFullYear().toString()));
    return ['All', ...Array.from(years).sort((a,b) => b - a)];
  }, [activity]);

  const tabs = [
    { id: 'overview', label: 'Tax Overview', icon: '📊' },
    { id: 'transactions', label: 'Transactions', icon: '📋' },
    { id: 'reports', label: 'Export Reports', icon: '📄' }
  ];

  return (
    <div className="max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent mb-2">
          DeFi Tax Estimator
        </h1>
        <p className="text-gray-400 text-lg">Calculate your cryptocurrency tax obligations</p>
      </div>

      {/* Disclaimer Banner */}
      <div className="bg-gradient-to-r from-yellow-600/20 to-orange-600/20 backdrop-blur-sm rounded-xl p-6 border border-yellow-500/30 mb-8">
        <div className="flex items-start gap-4">
          <div className="bg-yellow-500/20 p-3 rounded-xl">
            <span className="text-2xl">⚠️</span>
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-yellow-300 mb-2">Important Disclaimer</h3>
            <p className="text-gray-300 text-sm leading-relaxed">
              This is a <strong>simulated tax estimator</strong> for educational purposes and is NOT financial or tax advice. 
              Tax laws vary significantly by jurisdiction. Always consult a professional tax advisor for accurate calculations and filing requirements.
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50 shadow-2xl mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Year Filter */}
          <div className="flex items-center gap-4">
            <label htmlFor="yearFilter" className="text-sm font-medium text-gray-300">Tax Year:</label>
            <select
              id="yearFilter"
              className="bg-gray-800/60 border border-gray-600/50 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all duration-200"
              value={filterByYear}
              onChange={(e) => setFilterByYear(e.target.value)}
            >
              {availableYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          {/* Tab Navigation */}
          <div className="flex bg-gray-800/60 rounded-lg p-1 border border-gray-700/50">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                  selectedTab === tab.id
                    ? "bg-orange-600 text-white shadow-lg"
                    : "text-gray-300 hover:text-white hover:bg-gray-700/50"
                }`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tax Overview Tab */}
      {selectedTab === 'overview' && (
        <div className="space-y-8">
          {/* Main Tax Summary */}
          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 shadow-2xl">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white mb-2">Total Estimated Tax</h2>
              <div className="text-6xl font-bold bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent mb-2">
                ${calculateTaxes.totalEstimatedTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
              <p className="text-gray-400">Based on current activity and mock tax rates</p>
            </div>

            {/* Tax Breakdown Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Yield Farming Income */}
              <div className="bg-gradient-to-br from-blue-600/20 to-blue-700/20 border border-blue-500/30 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-blue-500/20 p-3 rounded-xl">
                    <span className="text-2xl">🌾</span>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-white">
                      ${calculateTaxes.yieldFarmingIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                    <p className="text-xs text-gray-400">Income</p>
                  </div>
                </div>
                <h4 className="text-lg font-semibold text-blue-300 mb-2">Yield Farming Income</h4>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Tax Rate:</span>
                  <span className="text-blue-300 font-semibold">{TAX_RATES.YIELD_FARMING_INCOME * 100}%</span>
                </div>
                <div className="flex items-center justify-between text-sm mt-1">
                  <span className="text-gray-400">Tax Owed:</span>
                  <span className="text-white font-semibold">
                    ${(calculateTaxes.yieldFarmingIncome * TAX_RATES.YIELD_FARMING_INCOME).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Short-Term Capital Gains */}
              <div className="bg-gradient-to-br from-orange-600/20 to-orange-700/20 border border-orange-500/30 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-orange-500/20 p-3 rounded-xl">
                    <span className="text-2xl">📈</span>
                  </div>
                  <div className="text-right">
                    <p className={`text-2xl font-bold ${calculateTaxes.shortTermCapitalGains >= 0 ? 'text-white' : 'text-red-400'}`}>
                      ${calculateTaxes.shortTermCapitalGains.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                    <p className="text-xs text-gray-400">Gains/Loss</p>
                  </div>
                </div>
                <h4 className="text-lg font-semibold text-orange-300 mb-2">Short-Term Gains</h4>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Tax Rate:</span>
                  <span className="text-orange-300 font-semibold">{TAX_RATES.CAPITAL_GAINS_SHORT_TERM * 100}%</span>
                </div>
                <div className="flex items-center justify-between text-sm mt-1">
                  <span className="text-gray-400">Tax Owed:</span>
                  <span className="text-white font-semibold">
                    ${(Math.max(0, calculateTaxes.shortTermCapitalGains) * TAX_RATES.CAPITAL_GAINS_SHORT_TERM).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Long-Term Capital Gains */}
              <div className="bg-gradient-to-br from-purple-600/20 to-purple-700/20 border border-purple-500/30 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-purple-500/20 p-3 rounded-xl">
                    <span className="text-2xl">💎</span>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-white">
                      ${calculateTaxes.longTermCapitalGains.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                    <p className="text-xs text-gray-400">Gains/Loss</p>
                  </div>
                </div>
                <h4 className="text-lg font-semibold text-purple-300 mb-2">Long-Term Gains</h4>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Tax Rate:</span>
                  <span className="text-purple-300 font-semibold">{TAX_RATES.CAPITAL_GAINS_LONG_TERM * 100}%</span>
                </div>
                <div className="flex items-center justify-between text-sm mt-1">
                  <span className="text-gray-400">Tax Owed:</span>
                  <span className="text-white font-semibold">
                    ${(Math.max(0, calculateTaxes.longTermCapitalGains) * TAX_RATES.CAPITAL_GAINS_LONG_TERM).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Tax Tips */}
          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 shadow-2xl">
            <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <span className="text-2xl">💡</span>
              Tax Optimization Tips
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  title: "Hold for Long-Term",
                  desc: "Assets held over 1 year qualify for lower long-term capital gains rates",
                  color: "emerald"
                },
                {
                  title: "Harvest Losses",
                  desc: "Realize capital losses to offset gains and reduce your tax burden",
                  color: "blue"
                },
                {
                  title: "Track Everything",
                  desc: "Keep detailed records of all transactions, including gas fees as deductible expenses",
                  color: "purple"
                },
                {
                  title: "Professional Help",
                  desc: "Consider hiring a crypto-savvy CPA for complex DeFi activities",
                  color: "orange"
                }
              ].map((tip, index) => (
                <div key={index} className={`bg-${tip.color}-600/20 border border-${tip.color}-500/30 rounded-xl p-4`}>
                  <h4 className={`text-lg font-semibold text-${tip.color}-300 mb-2`}>{tip.title}</h4>
                  <p className="text-gray-300 text-sm">{tip.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Transactions Tab */}
      {selectedTab === 'transactions' && (
        <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <span className="text-2xl">📋</span>
            Taxable Transactions Breakdown
          </h2>
          
          {calculateTaxes.transactions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700/50">
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-300 uppercase tracking-wide">Date</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-300 uppercase tracking-wide">Type</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-300 uppercase tracking-wide">Description</th>
                    <th className="text-right py-4 px-4 text-sm font-semibold text-gray-300 uppercase tracking-wide">Amount (USD)</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-300 uppercase tracking-wide">Tax Event</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700/50">
                  {calculateTaxes.transactions.map((tx, index) => (
                    <tr key={index} className="hover:bg-gray-800/40 transition-colors duration-200">
                      <td className="py-4 px-4 text-gray-300 text-sm">
                        {new Date(tx.timestamp).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          tx.type === 'Yield Income' 
                            ? 'bg-blue-500/20 text-blue-300' 
                            : 'bg-orange-500/20 text-orange-300'
                        }`}>
                          {tx.type}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-gray-300 text-sm max-w-xs truncate">
                        {tx.description}
                      </td>
                      <td className="py-4 px-4 text-right text-sm">
                        <span className={`font-semibold ${
                          tx.amount >= 0 ? 'text-emerald-400' : 'text-red-400'
                        }`}>
                          ${Math.abs(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          tx.taxableEvent.includes('Loss')
                            ? 'bg-red-500/20 text-red-300'
                            : tx.taxableEvent.includes('Income')
                            ? 'bg-blue-500/20 text-blue-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}>
                          {tx.taxableEvent}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-700/50 rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-3xl text-gray-500">📋</span>
              </div>
              <p className="text-gray-400 text-lg">No taxable transactions found</p>
              <p className="text-gray-500 text-sm">for the selected time period</p>
            </div>
          )}
        </div>
      )}

      {/* Reports Tab */}
      {selectedTab === 'reports' && (
        <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <span className="text-2xl">📄</span>
            Export Tax Reports
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                title: "Form 8949 Preview",
                desc: "Capital gains and losses for Schedule D",
                icon: "📊",
                color: "blue",
                format: "PDF"
              },
              {
                title: "Transaction History",
                desc: "Complete record of all DeFi activities",
                icon: "📋",
                color: "emerald",
                format: "CSV"
              },
              {
                title: "Income Summary",
                desc: "Yield farming and staking rewards",
                icon: "💰",
                color: "purple",
                format: "PDF"
              },
              {
                title: "Tax Summary Report",
                desc: "Overview of all tax obligations",
                icon: "🧾",
                color: "orange",
                format: "PDF"
              }
            ].map((report, index) => (
              <div key={index} className={`bg-${report.color}-600/20 border border-${report.color}-500/30 rounded-xl p-6 hover:bg-${report.color}-600/30 transition-all duration-200 cursor-pointer group`}>
                <div className="flex items-start justify-between mb-4">
                  <div className={`bg-${report.color}-500/20 p-3 rounded-xl group-hover:scale-110 transition-transform duration-200`}>
                    <span className="text-2xl">{report.icon}</span>
                  </div>
                  <div className={`px-2 py-1 bg-${report.color}-500/20 rounded text-xs font-semibold text-${report.color}-300`}>
                    {report.format}
                  </div>
                </div>
                <h4 className={`text-lg font-semibold text-${report.color}-300 mb-2`}>{report.title}</h4>
                <p className="text-gray-300 text-sm mb-4">{report.desc}</p>
                <button className={`w-full py-2 px-4 bg-${report.color}-600 hover:bg-${report.color}-700 rounded-lg text-white text-sm font-medium transition-colors duration-200`}>
                  Generate Report
                </button>
              </div>
            ))}
          </div>

          <div className="mt-8 p-6 bg-gray-800/60 border border-gray-700/30 rounded-xl">
            <h4 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <span>ℹ️</span>
              Report Features
            </h4>
            <ul className="text-sm text-gray-300 space-y-2">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-emerald-400 rounded-full"></span>
                Professional formatting for tax professionals
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                Compatible with popular tax software
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                Detailed transaction categorization
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-orange-400 rounded-full"></span>
                Cost basis calculations included
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}