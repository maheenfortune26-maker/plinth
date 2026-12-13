import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import store from "./app/store";
import App from "./App";
import RouteBoundary from "./components/ErrorBoundary";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <RouteBoundary>
          <App />
        </RouteBoundary>
        <Toaster position="bottom-center" toastOptions={{ style: { fontSize: 14, borderRadius: 6 } }} />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
