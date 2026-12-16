import { BrowserRouter, Route, Routes } from "react-router-dom";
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
import AdminLayout from "./layouts/AdminLayout";
import AdminTemplates from "./pages/AdminTemplates";
import AdminOrders from "./pages/AdminOrders";
import PaymentPage from "./pages/PaymentPage";
import AdminTemplatePreview from "./pages/AdminTemplatePreview";
import AdminOverview from "./pages/AdminOverview";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/design" element={<Catalog />} />
        <Route path="/design/:slug" element={<TemplateDetail />} />
        <Route path="/catalog" element={<Catalog />} />
        <Route path="/catalog/:slug" element={<TemplateDetail />} />
        <Route path="/order/:slug" element={<Order />} />
        <Route path="/payment/:orderId" element={<ProtectedRoute><PaymentPage /></ProtectedRoute>} />
        <Route path="/account" element={<Account />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/editor" element={<ProtectedRoute><Editor /></ProtectedRoute>} />
        <Route path="/guests" element={<ProtectedRoute><Guests /></ProtectedRoute>} />
        <Route path="/preview" element={<ProtectedRoute><PreviewPage /></ProtectedRoute>} />
        <Route path="/i/:slug" element={<PublicInvitation />} />

        <Route path="/admin/template-preview/:slug" element={
          <ProtectedRoute requireAdmin><AdminTemplatePreview /></ProtectedRoute>
        } />
        <Route path="/admin" element={
          <ProtectedRoute requireAdmin><AdminLayout /></ProtectedRoute>
        }>
          <Route index element={<AdminOverview />} />
          <Route path="templates" element={<AdminTemplates />} />
          <Route path="orders" element={<AdminOrders />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;