import ReactDOM from "react-dom/client";
import ChatPage from "../pages/ChatPage";

const root = document.getElementById("root");
if (root) {
  ReactDOM.createRoot(root).render(<ChatPage />);
}
