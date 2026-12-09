import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AuthProvider, RequireRole } from './auth.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Home from './pages/Home.jsx';
import ChangePassword from './pages/ChangePassword.jsx';
import Users from './pages/admin/Users.jsx';
import CreateAdmin from './pages/admin/CreateAdmin.jsx';
import './styles.css';

const only = (types, el) => <RequireRole types={types}>{el}</RequireRole>;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route element={only(null, <Layout />)}>
            <Route index element={<Home />} />
            <Route path="account/password" element={<ChangePassword />} />
            <Route path="admin/users" element={only(['admin'], <Users />)} />
            <Route path="admin/admins/new" element={only(['admin'], <CreateAdmin />)} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
);
