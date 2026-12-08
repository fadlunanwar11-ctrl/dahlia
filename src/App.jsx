
import { BrowserRouter, Routes, Route } from "react-router-dom";
import TemplateDetail from "./pages/TemplateDetail";
import Home from "./pages/Home";
import Catalog from "./pages/Catalog";
import Order from "./pages/Order";
import Editor from "./pages/Editor";
import Guests from "./pages/Guests";
import PublicInvitation from "./pages/PublicInvitation";
import Account from "./pages/Account";
import Dashboard from "./pages/Dashboard";
import PreviewPage from "./pages/PreviewPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/catalog" element={<Catalog />} />
        <Route path="/catalog/:slug" element={<TemplateDetail />} />
        <Route path="/order/:slug" element={<Order />} />
        <Route path="/account" element={<Account />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/editor" element={<Editor />} />
        <Route path="/guests" element={<Guests />} />
        <Route path="/preview" element={<PreviewPage />} />
        <Route path="/i/:slug" element={<PublicInvitation />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
