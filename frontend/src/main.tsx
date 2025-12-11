
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

import { wallet } from "./lib/WalletManager";
await wallet.init();

createRoot(document.getElementById("root")!).render(<App />);
