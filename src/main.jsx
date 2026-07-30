import { StrictMode } from "react";
import { HashRouter } from "react-router-dom";
import { createRoot } from "react-dom/client";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import "./App.css";
import { AuthProvider } from "./pages/AuthContext.jsx";
import App from "./App.jsx";



createRoot(document.getElementById("root")).render(
  <StrictMode>
      
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
