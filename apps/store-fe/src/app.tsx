import { Route, Routes } from "react-router";
import { StoreLayout } from "./components/layout/store-layout.tsx";
import { AccountPage } from "./pages/account-page.tsx";
import { CartPage } from "./pages/cart-page.tsx";
import { CheckoutPage } from "./pages/checkout-page.tsx";
import { HomePage } from "./pages/home-page.tsx";
import { InfoPage } from "./pages/info-page.tsx";
import { LoginPage } from "./pages/login-page.tsx";
import { NotFoundPage } from "./pages/not-found-page.tsx";
import { OfferPage } from "./pages/offer-page.tsx";
import { OrderPage } from "./pages/order-page.tsx";
import { ProductPage } from "./pages/product-page.tsx";
import { ShopPage } from "./pages/shop-page.tsx";
import { TrackPage } from "./pages/track-page.tsx";

export function App() {
  return (
    <Routes>
      <Route element={<StoreLayout />}>
        <Route index element={<HomePage />} />
        <Route path="shop" element={<ShopPage />} />
        <Route path="shop/:categorySlug" element={<ShopPage />} />
        <Route path="products/:slug" element={<ProductPage />} />
        <Route path="offers/:offerId" element={<OfferPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="orders/:number" element={<OrderPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="account" element={<AccountPage />} />
        <Route path="track" element={<TrackPage />} />
        <Route path="info/:page" element={<InfoPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
