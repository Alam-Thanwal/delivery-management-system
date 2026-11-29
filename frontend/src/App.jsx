
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import AdminShipments from "./pages/AdminShipments";
import CreateShipment from "./pages/CreateShipment";
import ShipmentDetails from "./pages/ShipmentDetails";
import Riders from "./pages/Riders";
import DeliveryDashboard from "./pages/DeliveryDashboard";
import MyShipments from "./pages/MyShipments";

import DashboardLayout from "./layouts/DashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import DeliveryShipmentDetails from "./pages/DeliveryShipmentDetails";
import ShipmentHistory from "./pages/ShipmentHistory";
// const path = require("path");

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<Login />} />

        {/* =========================
            Admin Protected Routes
        ========================= */}
        <Route element={<ProtectedRoute allowedRole="admin" />}>
          <Route element={<DashboardLayout />}>
            <Route
              path="/admin/dashboard"
              element={<AdminDashboard />}
            />

            <Route
              path="/admin/shipments"
              element={<AdminShipments />}
            />

            <Route
              path="/admin/shipments/create"
              element={<CreateShipment />}
            />

            <Route
              path="/admin/shipments/:awbNumber"
              element={<ShipmentDetails />}
            />

            <Route
              path="/admin/riders"
              element={<Riders />}
            />
            <Route
              path="/admin/history"
              element={<ShipmentHistory />}
            />
          </Route>
        </Route>

        {/* =========================
            Delivery Protected Routes
        ========================= */}
        <Route element={<ProtectedRoute allowedRole="delivery" />}>
          <Route element={<DashboardLayout />}>
            <Route
              path="/delivery/dashboard"
              element={<DeliveryDashboard />}
            />

            <Route
              path="/delivery/shipments"
              element={<MyShipments />}
            />
            <Route
              path="/delivery/history"
              element={<ShipmentHistory />}
            />
            <Route
              path="/delivery/shipments/:awbNumber"
              element={<DeliveryShipmentDetails />}
            />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
