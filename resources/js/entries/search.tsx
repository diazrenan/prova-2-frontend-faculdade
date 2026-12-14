import ReactDOM from "react-dom/client";
import SearchPage from "../pages/SearchPage";

const root = document.getElementById("root");
if (root) {
  ReactDOM.createRoot(root).render(<SearchPage />);
}
