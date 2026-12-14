import ReactDOM from "react-dom/client";
import AddressesPage from "../pages/AddressesPage";

const root = document.getElementById("root");
if (root) {
  ReactDOM.createRoot(root).render(<AddressesPage />);
}
