import { StrictMode, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router';
import { AuthProvider, RequireRole, useAuth } from './auth.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import Layout from './components/Layout.jsx';
import Toaster from './components/Toaster.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Home from './pages/Home.jsx';
import ChangePassword from './pages/ChangePassword.jsx';
import Reports from './pages/Reports.jsx';
import Brands from './pages/buyer/Brands.jsx';
import Brand from './pages/buyer/Brand.jsx';
import Cart from './pages/buyer/Cart.jsx';
import BuyerOrders from './pages/buyer/Orders.jsx';
import Profile from './pages/buyer/Profile.jsx';
import Storefronts from './pages/business_owner/Storefronts.jsx';
import Products from './pages/business_owner/Products.jsx';
import BoOrders from './pages/business_owner/Orders.jsx';
import FindEquipment from './pages/business_owner/Equipment.jsx';
import BookEquipment from './pages/business_owner/BookEquipment.jsx';
import NewRequest from './pages/business_owner/NewRequest.jsx';
import BoRequests from './pages/business_owner/Requests.jsx';
import BoBookings from './pages/business_owner/Bookings.jsx';
import BoProfile from './pages/business_owner/Profile.jsx';
import Workshops from './pages/workshop_owner/Workshops.jsx';
import WoEquipment from './pages/workshop_owner/Equipment.jsx';
import RentalHistory from './pages/workshop_owner/RentalHistory.jsx';
import Availability from './pages/workshop_owner/Availability.jsx';
import WoBookings from './pages/workshop_owner/Bookings.jsx';
import WoRequests from './pages/workshop_owner/Requests.jsx';
import WoProfile from './pages/workshop_owner/Profile.jsx';
import Users from './pages/admin/Users.jsx';
import CreateAdmin from './pages/admin/CreateAdmin.jsx';
import Complaints from './pages/admin/Complaints.jsx';
import Listings from './pages/admin/Listings.jsx';
import Catalog from './pages/admin/Catalog.jsx';
import AdminProfile from './pages/admin/Profile.jsx';
import './styles.css';

const only = (types, el) => <RequireRole types={types}>{el}</RequireRole>;
const buyer = ['buyer'];
const bo = ['business_owner'];
const wo = ['workshop_owner'];
const admin = ['admin'];

function IndexRoute() {
  const { user } = useAuth();
  if (user === undefined) return null;
  if (!user) return <Landing />;
  if (user.user_type === 'buyer') return <Navigate to="/brands" replace />;
  return <Home />;
}

function RouteChangeHandler() {
  const { pathname } = useLocation();
  const prev = useRef(pathname);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (prev.current !== pathname) {
      prev.current = pathname;
      const raf = requestAnimationFrame(() => {
        const heading = document.querySelector('main h1, h1');
        if (heading) {
          if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
          heading.focus({ preventScroll: true });
        }
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [pathname]);

  return null;
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <RouteChangeHandler />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route element={<Layout />}>
              <Route index element={<IndexRoute />} />
              <Route path="account/password" element={only(null, <ChangePassword />)} />
              <Route path="reports" element={only([...admin, ...bo, ...wo], <Reports />)} />

              <Route path="brands" element={<Brands />} />
              <Route path="brands/:id" element={<Brand />} />
              <Route path="cart" element={only(buyer, <Cart />)} />
              <Route path="orders" element={only(buyer, <BuyerOrders />)} />
              <Route path="profile" element={only(buyer, <Profile />)} />

              <Route path="bo/brands" element={only(bo, <Storefronts />)} />
              <Route path="bo/brands/:id" element={only(bo, <Products />)} />
              <Route path="bo/orders" element={only(bo, <BoOrders />)} />
              <Route path="equipment" element={only(bo, <FindEquipment />)} />
              <Route path="equipment/:id" element={only(bo, <BookEquipment />)} />
              <Route path="bo/requests/new" element={only(bo, <NewRequest />)} />
              <Route path="bo/requests" element={only(bo, <BoRequests />)} />
              <Route path="bo/bookings" element={only(bo, <BoBookings />)} />
              <Route path="bo/profile" element={only(bo, <BoProfile />)} />

              <Route path="wo/workshops" element={only(wo, <Workshops />)} />
              <Route path="wo/workshops/:id/machines" element={only(wo, <WoEquipment />)} />
              <Route path="wo/equipment" element={<Navigate to="/wo/workshops" replace />} />
              <Route path="wo/rental-history" element={only(wo, <RentalHistory />)} />
              <Route path="wo/availability" element={only(wo, <Availability />)} />
              <Route path="wo/bookings" element={only(wo, <WoBookings />)} />
              <Route path="wo/requests" element={only(wo, <WoRequests />)} />
              <Route path="wo/profile" element={only(wo, <WoProfile />)} />

              <Route path="admin/users" element={only(admin, <Users />)} />
              <Route path="admin/admins/new" element={only(admin, <CreateAdmin />)} />
              <Route path="admin/complaints" element={only(admin, <Complaints />)} />
              <Route path="admin/listings" element={only(admin, <Listings />)} />
              <Route path="admin/catalog" element={only(admin, <Catalog />)} />
              <Route path="admin/profile" element={only(admin, <AdminProfile />)} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <Toaster />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
);
