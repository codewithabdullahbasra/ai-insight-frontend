import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { useStore } from "@/store/useStore";

// Rehydrate user from stored JWT token on app boot
useStore.getState().rehydrate();

createRoot(document.getElementById("root")!).render(<App />);
