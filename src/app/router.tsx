import { createBrowserRouter, Navigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import AuthLayout from '../components/layout/AuthLayout';
import ForgotPasswordPage from '../features/auth/pages/ForgotPasswordPage';
import LoginPage from '../features/auth/pages/LoginPage';
import RegisterPage from '../features/auth/pages/RegisterPage';
import ResetPasswordPage from '../features/auth/pages/ResetPasswordPage';
import VerifyEmailPage from '../features/auth/pages/VerifyEmailPage';
import DashboardPage from '../features/dashboard/pages/DashboardPage';
import EditProductPage from '../features/products/pages/EditProductPage';
import LowStockPage from '../features/products/pages/LowStockPage';
import NewProductPage from '../features/products/pages/NewProductPage';
import ProductsPage from '../features/products/pages/ProductsPage';
import ProductDetailPage from '../features/products/pages/ProductDetailPage';
import CustomerDetailPage from '../features/customers/pages/CustomerDetailPage';
import CustomersPage from '../features/customers/pages/CustomersPage';
import DebtorsPage from '../features/customers/pages/DebtorsPage';
import EditCustomerPage from '../features/customers/pages/EditCustomerPage';
import NewCustomerPage from '../features/customers/pages/NewCustomerPage';
import ExpenseCategoriesPage from '../features/expenses/pages/ExpenseCategoriesPage';
import EditExpensePage from '../features/expenses/pages/EditExpensePage';
import ExpensesPage from '../features/expenses/pages/ExpensesPage';
import NewExpensePage from '../features/expenses/pages/NewExpensePage';
import ProfilePage from '../features/profile/pages/ProfilePage';
import AddStaffPage from '../features/staff/pages/AddStaffPage';
import StaffDetailPage from '../features/staff/pages/StaffDetailPage';
import StaffPage from '../features/staff/pages/StaffPage';
import SaleDetailPage from '../features/sales/pages/SaleDetailPage';
import SalesPage from '../features/sales/pages/SalesPage';
import WelcomePage from '../features/auth/pages/WelcomePage';
import SellPage from '../features/sales/pages/SellPage';
import GuestRoute from '../routes/GuestRoute';
import { PATHS } from '../routes/paths';
import ProtectedRoute from '../routes/ProtectedRoute';
import RoleRoute from '../routes/RoleRoute';

export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: PATHS.welcome, element: <WelcomePage /> },
          { path: PATHS.register, element: <RegisterPage /> },
          { path: PATHS.login, element: <LoginPage /> },
          { path: PATHS.verifyEmail, element: <VerifyEmailPage /> },
          { path: PATHS.forgotPassword, element: <ForgotPasswordPage /> },
          { path: PATHS.resetPassword, element: <ResetPasswordPage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: PATHS.dashboard, element: <DashboardPage /> },
          { path: PATHS.sell, element: <SellPage /> },
          { path: PATHS.sales, element: <SalesPage /> },
          { path: PATHS.saleDetail, element: <SaleDetailPage /> },
          { path: PATHS.profile, element: <ProfilePage /> },
          { path: PATHS.products, element: <ProductsPage /> },
          { path: PATHS.productDetail, element: <ProductDetailPage /> },
          { path: PATHS.lowStock, element: <LowStockPage /> },
          { path: PATHS.customers, element: <CustomersPage /> },
          { path: PATHS.debtors, element: <DebtorsPage /> },
          { path: PATHS.customerDetail, element: <CustomerDetailPage /> },
          {
            element: <RoleRoute need='isOwner' />,
            children: [
              { path: PATHS.newCustomer, element: <NewCustomerPage /> },
              { path: PATHS.editCustomer, element: <EditCustomerPage /> },
              { path: PATHS.editExpense, element: <EditExpensePage /> },
              { path: PATHS.expenseCategories, element: <ExpenseCategoriesPage /> },
              { path: PATHS.staff, element: <StaffPage /> },
              { path: PATHS.newStaff, element: <AddStaffPage /> },
              { path: PATHS.staffDetail, element: <StaffDetailPage /> },
            ],
          },
          {
            element: <RoleRoute need='canRecordExpenses' />,
            children: [
              { path: PATHS.expenses, element: <ExpensesPage /> },
              { path: PATHS.newExpense, element: <NewExpensePage /> },
            ],
          },
          {
            element: <RoleRoute need='canAddProducts' />,
            children: [{ path: PATHS.newProduct, element: <NewProductPage /> }],
          },
          {
            element: <RoleRoute need='isOwner' />,
            children: [{ path: PATHS.editProduct, element: <EditProductPage /> }],
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to={PATHS.register} replace /> },
]);
