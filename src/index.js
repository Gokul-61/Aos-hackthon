import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { Toaster } from "react-hot-toast"; // Keep this import
import { AppProvider } from "./context/AppContext"; // Ensure AppProvider is imported

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <AppProvider>
      <App />
      {/* The Toaster component must ONLY be here, at the top level */}
      <Toaster 
        position="bottom-center"
        toastOptions={{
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
    </AppProvider>
  </React.StrictMode>
);
