import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import ExpensesPage from "./ExpensesPage";
import "./index.css";

const onExpenses = /^\/tracker\/?$/.test(window.location.pathname);

createRoot(document.getElementById("root")!).render(
  <StrictMode>{onExpenses ? <ExpensesPage /> : <App />}</StrictMode>,
);
