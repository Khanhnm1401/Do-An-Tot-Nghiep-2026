import { createBrowserRouter, Navigate } from 'react-router-dom';
import ClientLayout from '../layouts/ClientLayout';
import AdminLayout from '../layouts/AdminLayout';
import PrivateRoute from './PrivateRoute';
import AdminRoute from './AdminRoute';
import HomePage from '../pages/client/Home';
import LoginPage from '../pages/client/Login';
import ForgotPasswordPage from '../pages/client/ForgotPassword';
import ResetPasswordPage from '../pages/client/ResetPassword';
import VerifyEmailPage from '../pages/client/VerifyEmail';
import PolicyPage from '../pages/client/Policies';
import SearchPage from '../pages/client/Search';
import CategoryPage from '../pages/client/Category';
import BrandsPage from '../pages/client/Brands';
import BrandDetailPage from '../pages/client/Brands/BrandDetail';
import ProductDetailPage from '../pages/client/ProductDetail';
import CartPage from '../pages/client/Cart';
import CheckoutPage from '../pages/client/Checkout';
import OrderSuccessPage from '../pages/client/OrderSuccess';
import ProfilePage from '../pages/client/Account/Profile';
import OrdersPage from '../pages/client/Account/Orders';
import OrderDetailPage from '../pages/client/Account/OrderDetail';
import AddressesPage from '../pages/client/Account/Addresses';
import PurchasesPage from '../pages/client/Account/Purchases';
import AdminDashboard from '../pages/admin/Dashboard';
import ProductList from '../pages/admin/Products/ProductList';
import ProductForm from '../pages/admin/Products/ProductForm';
import CategoriesPage from '../pages/admin/Categories';
import AdminBrandsPage from '../pages/admin/Brands';
import OrderList from '../pages/admin/Orders/OrderList';
import AdminOrderDetail from '../pages/admin/Orders/OrderDetail';
import InventoryPage from '../pages/admin/Stock/Inventory';
import ReceiptsPage from '../pages/admin/Stock/Receipts';
import IssuesPage from '../pages/admin/Stock/Issues';
import MovementsPage from '../pages/admin/Stock/Movements';
import ReportsPage from '../pages/admin/Reports';
import SettingsPage from '../pages/admin/Settings';
import AiMarketingPage from '../pages/admin/AiMarketing';
import CustomersPage from '../pages/admin/Customers';
import AdminReviewsPage from '../pages/admin/Reviews';
import VouchersPage from '../pages/admin/Vouchers';
import BannersPage from '../pages/admin/Banners';
import AdminChatPage from '../pages/admin/Chat';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <ClientLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <Navigate to="/login?tab=register" replace /> },
      { path: 'forgot-password', element: <ForgotPasswordPage /> },
      { path: 'reset-password', element: <ResetPasswordPage /> },
      { path: 'verify-email', element: <VerifyEmailPage /> },
      { path: 'policies/:slug', element: <PolicyPage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'category/:slug', element: <CategoryPage /> },
      { path: 'brands', element: <BrandsPage /> },
      { path: 'brand/:id', element: <BrandDetailPage /> },
      { path: 'product/:slug', element: <ProductDetailPage /> },
      { path: 'cart', element: <CartPage /> },
      {
        path: 'checkout',
        element: (
          <PrivateRoute>
            <CheckoutPage />
          </PrivateRoute>
        ),
      },
      {
        path: 'order-success/:code',
        element: (
          <PrivateRoute>
            <OrderSuccessPage />
          </PrivateRoute>
        ),
      },
      {
        path: 'account/profile',
        element: (
          <PrivateRoute>
            <ProfilePage />
          </PrivateRoute>
        ),
      },
      {
        path: 'account/orders',
        element: (
          <PrivateRoute>
            <OrdersPage />
          </PrivateRoute>
        ),
      },
      {
        path: 'account/orders/:code',
        element: (
          <PrivateRoute>
            <OrderDetailPage />
          </PrivateRoute>
        ),
      },
      {
        path: 'account/addresses',
        element: (
          <PrivateRoute>
            <AddressesPage />
          </PrivateRoute>
        ),
      },
      {
        path: 'account/purchases',
        element: (
          <PrivateRoute>
            <PurchasesPage />
          </PrivateRoute>
        ),
      },
    ],
  },
  {
    path: '/admin',
    element: (
      <AdminRoute>
        <AdminLayout />
      </AdminRoute>
    ),
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: 'products', element: <ProductList /> },
      { path: 'products/new', element: <ProductForm /> },
      { path: 'products/:id', element: <ProductForm /> },
      { path: 'categories', element: <CategoriesPage /> },
      { path: 'brands', element: <AdminBrandsPage /> },
      { path: 'orders', element: <OrderList /> },
      { path: 'orders/:id', element: <AdminOrderDetail /> },
      { path: 'stock/inventory', element: <InventoryPage /> },
      { path: 'stock/receipts', element: <ReceiptsPage /> },
      { path: 'stock/issues', element: <IssuesPage /> },
      { path: 'stock/movements', element: <MovementsPage /> },
      { path: 'reports', element: <ReportsPage /> },
      { path: 'customers', element: <CustomersPage /> },
      { path: 'reviews', element: <AdminReviewsPage /> },
      { path: 'vouchers', element: <VouchersPage /> },
      { path: 'banners', element: <BannersPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'ai-marketing', element: <AiMarketingPage /> },
      { path: 'chat', element: <AdminChatPage /> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
