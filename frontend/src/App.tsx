import Login from "./pages/Login.tsx";
import { Routes, Route, Navigate } from "react-router";
import PublicRoutes from "./components/PublicRoute.tsx";
import PrivateRoute from "./components/PrivateRoute.tsx";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions.tsx";
import Categories from "./pages/Categories.tsx";
import Budgets from "./pages/Budgets.tsx";
import Goals from "./pages/Goals";
import Reports from "./pages/Reports";
function App() {
  return (
    <div>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicRoutes></PublicRoutes>}>
          <Route path="/login" element={<Login></Login>}></Route>
          <Route path="/register" element={<Register></Register>}></Route>
        </Route>

        {/* Protected Routes */}
        <Route element={<PrivateRoute></PrivateRoute>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/budgets" element={<Budgets />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/reports" element={<Reports />} />
        </Route>

        {/* Default Route */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </div>
  );
}

export default App;
