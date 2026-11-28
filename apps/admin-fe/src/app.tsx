import { Navigate, Route, Routes } from "react-router";
import { AdminLayout } from "./components/layout/admin-layout.tsx";
import { CategoriesPage } from "./pages/categories-page.tsx";
import { DashboardPage } from "./pages/dashboard-page.tsx";
import { InvitePage } from "./pages/invite-page.tsx";
import { LoginPage } from "./pages/login-page.tsx";
import { NewOrderPage } from "./pages/new-order-page.tsx";
import { OfferEditPage } from "./pages/offer-edit-page.tsx";
import { OffersPage } from "./pages/offers-page.tsx";
import { OrderDetailPage } from "./pages/order-detail-page.tsx";
import { OrdersPage } from "./pages/orders-page.tsx";
import { ProductEditPage } from "./pages/product-edit-page.tsx";
import { ProductsPage } from "./pages/products-page.tsx";
import { SettingsPage } from "./pages/settings-page.tsx";
import { TeamPage } from "./pages/team-page.tsx";

export function App() {
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route path="invite/:token" element={<InvitePage />} />
      <Route element={<AdminLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="orders/new" element={<NewOrderPage />} />
        <Route path="orders/:id" element={<OrderDetailPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/new" element={<ProductEditPage />} />
        <Route path="products/:id" element={<ProductEditPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="offers" element={<OffersPage />} />
        <Route path="offers/new" element={<OfferEditPage />} />
        <Route path="offers/:id" element={<OfferEditPage />} />
        <Route path="team" element={<TeamPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
