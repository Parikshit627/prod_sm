
  import { bootstrapSessionFromUrl } from "./bootstrapSession";
  import { createRoot } from "react-dom/client";
  import App from "./App.tsx";
  import "./index.css";
  import { hydrateAuthFromUrl } from "./utils/reactAuthHydration";

  // When Angular opens React on a different origin/port, it passes the login
  // context in the URL so React can populate localStorage before rendering.
  hydrateAuthFromUrl();

  bootstrapSessionFromUrl();

  createRoot(document.getElementById("root")!).render(<App />);
  