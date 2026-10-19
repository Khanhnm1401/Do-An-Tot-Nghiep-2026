import { createBrowserRouter, Navigate } from 'react-router-dom';
import ClientLayout from '../layouts/ClientLayout';
import AdminLayout from '../layouts/AdminLayout';
import PrivateRoute from './PrivateRoute';
import AdminRoute from './AdminRoute';
import HomePage from '../pages/client/Home';
import LoginPage from '../pages/client/Login';
import RegisterPage from '../pages/client/Register';
import SearchPage from '../pages/client/Search';
import CategoryPage from '../pages/client/Category';
import ProductDetailPage from '../pages/client/ProductDetail';
import CartPage from '../pages/client/Cart';
import CheckoutPage from '../pages/client/Checkout';
import ProfilePage from '../pages/client/Account/Profile';
import OrdersPage from '../pages/client/Account/Orders';
import AdminDashboard from '../pages/admin/Dashboard';
import ProductList from '../pages/admin/Products/ProductList';
import ProductForm from '../pages/admin/Products/ProductForm';
import CategoriesPage from '../pages/admin/Categories';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <ClientLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'category/:slug', element: <CategoryPage /> },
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
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
