import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "react-toastify/dist/ReactToastify.css";
import "./styles/global.css";
import "./styles/gradient.css";
import { AuthProvider } from "./context/authContext";
import { SocketProvider } from "./context/socketContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <SocketProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </SocketProvider>
  </React.StrictMode>
);