import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App";
import { applyCapacitorAndroidDocumentClass } from "./lib/capacitorPlatform";
import "./index.css";
import "./theme/android-only.css";

// No-op on website; activates html.capacitor-android + viewport-fit in the APK WebView.
applyCapacitorAndroidDocumentClass();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
