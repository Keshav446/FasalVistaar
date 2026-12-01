
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./features/home/Home";
import VerifyProduct from "./features/Verification/VerificationProduct";
import HelpSupport from "./features/HelpSupport/HelpSupport";
import Login from "./features/Authentication/Login";
import Register from "./features/Authentication/Register";
import Products from "./features/products/Products";
import Sellers from "./features/sellers/Sellers";
import Knowledge from "./features/knowledge/Knowledge";
import ProductDetails from "./features/products/ProductDetails";
import SellerDashboard from "./dashboards/seller/SellerDashboard";
import CropDetails from "./features/knowledge/CropDetails";
import Chatbot from "./features/chatbot/Chatbot";
import CustomCompare from "./features/products/CustomCompare";
import AdminLogin from "./features/Authentication/AdminLogin";
import AdminDashboard from "./dashboards/admin/adminDashboard";
import Profile from "./features/Authentication/Profile";

import { LocationProvider } from "./context/LocationContext";
import { AuthProvider } from "./context/AuthContext";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LocationProvider>
          <Routes>
            <Route path="/" element={<Home />} />

            <Route path="/verify-product" element={<VerifyProduct />} />

            <Route path="/help-support" element={<HelpSupport />} />

            <Route path="/login" element={<Login />} />

            <Route path="/register" element={<Register />} />

            <Route path="/compare-products" element={<Products />} />

            <Route path="/compare-products/:id" element={<ProductDetails />} />

            <Route path="/compare-custom" element={<CustomCompare />} />

            <Route path="/sellers" element={<Sellers />} />

            <Route path="/seller-dashboard" element={<SellerDashboard />} />

            <Route path="/knowledge" element={<Knowledge />} />

            <Route path="/knowledge/:slug" element={<CropDetails />} />

            <Route path="/ask-expert" element={<Chatbot />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </LocationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
