import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Store from './pages/Store';
// 👇 ON IMPORTE TON FICHIER EXISTANT (C'est lui le vrai Inventaire)
import ProductManager from './pages/ProductManager';
import OrderManager from './pages/OrderManager';
import AdminLayout from './pages/AdminLayout';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 1. LOGIN (Racine) */}
        <Route path="/" element={<Login />} />

        {/* 2. SHOP (Client) */}
        <Route path="/shop" element={<Store />} />

        {/* 3. ADMIN (Back-office) */}
        <Route path="/admin" element={<AdminLayout />}>
          {/* Par défaut, on redirige vers l'inventaire */}
          <Route index element={<Navigate to="/admin/inventory" replace />} />

          {/* ✅ ICI : Inventaire = Ton ProductManager existant */}
          <Route path="inventory" element={<ProductManager />} />

          {/* ✅ ICI : Commandes = Ton OrderManager existant */}
          <Route path="orders" element={<OrderManager />} />
        </Route>

        {/* 4. SÉCURITÉ */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}