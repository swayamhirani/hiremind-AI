import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { AuthProvider } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";

import App from "./App";
import "./index.css";

createRoot(
  document.getElementById("root")!
).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <App />

          {/* Global Toast Notifications */}
          <Toaster
            position="top-right"
            reverseOrder={false}
            gutter={10}
            toastOptions={{
              duration: 4000,

              style: {
                background:
                  "rgba(19,19,42,0.92)",
                color: "#f8fafc",
                border:
                  "1px solid rgba(99,102,241,0.25)",
                borderRadius: "14px",
                fontSize: "14px",
                padding:
                  "14px 16px",
                backdropFilter:
                  "blur(12px)",
                boxShadow:
                  "0 12px 30px rgba(0,0,0,0.28)",
              },

              success: {
                iconTheme: {
                  primary:
                    "#10b981",
                  secondary:
                    "#ffffff",
                },
              },

              error: {
                iconTheme: {
                  primary:
                    "#f43f5e",
                  secondary:
                    "#ffffff",
                },
              },

              loading: {
                iconTheme: {
                  primary:
                    "#6366f1",
                  secondary:
                    "#ffffff",
                },
              },
            }}
          />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>
);