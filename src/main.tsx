import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";

function mount(content: React.ReactNode) {
  const root = document.getElementById("root")!;
  const app = <BrowserRouter>{content}</BrowserRouter>;
  if (root.hasChildNodes()) {
    hydrateRoot(root, app);
  } else {
    createRoot(root).render(app);
  }
}

// The second design is only loaded by the dedicated local preview command.
if (import.meta.env.DEV && import.meta.env.MODE === "design-b") {
  import("./alternative/Preview").then(({ Preview }) => mount(<Preview />));
} else {
  mount(<App />);
}
