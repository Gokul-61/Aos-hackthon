import { createContext, useContext, useState, useEffect } from "react";
import toast from "react-hot-toast"; // This is the import

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [balances, setBalances] = useState({
    DAI: 1000,
    USDC: 500,
    ETH: 1.2,
  });

  const [activity, setActivity] = useState([]);
  const [isBeginnerMode, setIsBeginnerMode] = useState(true);
  const [wallet, setWallet] = useState(null); // Store connected wallet address

  // --- Authentication States ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authToken, setAuthToken] = useState(null); // To store mock token or user ID
  // A Set to store registered user emails (our mock database)
  const [registeredUsers, setRegisteredUsers] = useState(() => {
    // Initialize from localStorage to persist mock users
    const storedUsers = localStorage.getItem('registeredUsers');
    return storedUsers ? new Set(JSON.parse(storedUsers)) : new Set();
  });
  // --- End Authentication States ---

  // Attempt to load auth token from local storage on app start
  useEffect(() => {
    const storedAuthToken = localStorage.getItem('authToken');
    if (storedAuthToken) {
      setAuthToken(storedAuthToken);
      setIsAuthenticated(true);
    }
  }, []);

  // --- Authentication Functions ---
  const signInUser = (emailOrToken) => {
    setAuthToken(emailOrToken); // Store the email as a mock token for this demo
    setIsAuthenticated(true);
    localStorage.setItem('authToken', emailOrToken); // Persist mock token
    toast.success('Logged in successfully!'); // Added toast for immediate feedback
  };

  const signUpUser = (email) => {
    setRegisteredUsers(prev => {
      const newSet = new Set(prev);
      newSet.add(email);
      localStorage.setItem('registeredUsers', JSON.stringify(Array.from(newSet))); // Persist mock users
      return newSet;
    });
    toast.success('Signed up successfully!'); // Added toast for immediate feedback
  };

  const checkUserRegistered = (email) => {
    return registeredUsers.has(email);
  };

  const signOutUser = () => {
    setAuthToken(null);
    setIsAuthenticated(false);
    localStorage.removeItem('authToken'); // Clear persisted token
    // FIXED: Changed toast.info to toast() for generic message
    toast('You have been signed out.', { icon: '👋' }); 
  };
  // --- End Authentication Functions ---

  // --- Disconnect Wallet Function ---
  const disconnectWallet = () => {
    setWallet(null); // Clear the wallet address
    toast.success('Wallet disconnected successfully!');
  };
  // --- End Disconnect Wallet Function ---

  const updateBalance = (token, change) => {
    setBalances((prev) => ({
      ...prev,
      [token]: (prev[token] || 0) + change,
    }));
  };

  const logActivity = (message) => {
    setActivity((prev) => [
      { message, timestamp: Date.now() },
      ...prev,
    ]);
  };

  const toggleBeginnerMode = () => {
    setIsBeginnerMode((prev) => !prev);
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      toast.error("MetaMask not found. Please install MetaMask to connect a wallet.");
      return;
    }

    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      if (accounts.length > 0) {
        setWallet(accounts[0]);
        toast.success(`Connected wallet: ${accounts[0].slice(0, 6)}...`);
      } else {
        toast.error("No wallet accounts found or authorized.");
      }
    } catch (err) {
      console.error("Wallet connection error:", err);
      if (err.code === 4001) {
        toast.error("Wallet connection rejected by user.");
      } else {
        toast.error("Wallet connection failed. See console for details.");
      }
    }
  };

  const tokenPrices = { DAI: 1, USDC: 1, ETH: 3000, ATOM: 8, JUNO: 1.5, BNB: 300, CAKE: 3.5 };

  return (
    <AppContext.Provider
      value={{
        balances,
        updateBalance,
        activity,
        logActivity,
        isBeginnerMode,
        toggleBeginnerMode,
        wallet,
        connectWallet,
        disconnectWallet, // Make disconnectWallet available to consumers
        tokenPrices,
        isAuthenticated,
        signInUser,
        signUpUser,
        signOutUser,
        checkUserRegistered,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
