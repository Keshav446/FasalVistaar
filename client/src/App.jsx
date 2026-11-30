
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
import SellerDashboard from "./dashboards/seller/sellerDashboard";
import LocationTest from "./features/knowledge/LocationTest";
import CropDetails from "./features/knowledge/CropDetails";
import { LocationProvider } from "./context/LocationContext";
import Chatbot from "./features/chatbot/Chatbot";
import CustomCompare from "./features/products/CustomCompare";


function App() {
  return (
    <BrowserRouter>
      <LocationProvider>
        <Routes>
          {/* Home Page */}
          <Route path="/" element={<Home />} />

          {/* Verify Product Page */}
          <Route path="/verify-product" element={<VerifyProduct />} />

          {/* Help and Support Page */}
          <Route path="/help-support" element={<HelpSupport />} />

        {/* Help and Support Page */}
        <Route path="/help-support" element={<HelpSupport />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/compare-products" element={<Products />} />
        <Route path="/sellers" element={<Sellers />} />
        <Route path = "/knowledge" element ={ <Knowledge/>} />
        <Route path="/compare-products/:id" element={<ProductDetails />} />
        <Route path="/seller-dashboard" element={<SellerDashboard />} />
          <Route path="/compare-products" element={<Products />} />
          <Route path="/sellers" element={<Sellers />} />
          <Route path="/knowledge" element={<Knowledge />} />
          <Route path="/knowledge/:slug" element={<CropDetails />} />
          <Route path="/ask-expert" element={<Chatbot/>} />
          <Route path="/compare-custom" element={<CustomCompare />} />
        </Routes>
      </LocationProvider>
    </BrowserRouter>
  );
}

export default App;
