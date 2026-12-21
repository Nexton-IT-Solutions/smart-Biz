export const PATHS = {
  welcome: '/welcome',
  register: '/register',
  login: '/login',
  verifyEmail: '/verify-email',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  profile: '/profile',
  products: '/products',
  productDetail: '/products/:id',
  lowStock: '/products/low-stock',
  newProduct: '/products/new',
  editProduct: '/products/:id/edit',
  dashboard: '/',
  sell: '/sell',
  sales: '/sales',
  saleDetail: '/sales/:id',
  customers: '/customers',
  customerDetail: '/customers/:id',
  newCustomer: '/customers/new',
  editCustomer: '/customers/:id/edit',
  debtors: '/customers/debtors',
  expenses: '/expenses',
  newExpense: '/expenses/new',
  editExpense: '/expenses/:id/edit',
  expenseCategories: '/expenses/categories',
  staff: '/staff',
  newStaff: '/staff/new',
  staffDetail: '/staff/:id',
};

export function verifyEmailPath(email: string, phone?: string) {
  const params = new URLSearchParams({ email });
  if (phone) params.set('phone', phone);
  return `${PATHS.verifyEmail}?${params.toString()}`;
}

export function loginPath(email: string) {
  return `${PATHS.login}?email=${encodeURIComponent(email)}`;
}

export function forgotPasswordPath(email: string) {
  return email ? `${PATHS.forgotPassword}?email=${encodeURIComponent(email)}` : PATHS.forgotPassword;
}

export function resetPasswordPath(email: string) {
  return `${PATHS.resetPassword}?email=${encodeURIComponent(email)}`;
}

export function customerDetailPath(id: string) {
  return PATHS.customerDetail.replace(':id', id);
}

export function customerEditPath(id: string) {
  return PATHS.editCustomer.replace(':id', id);
}

export function expenseEditPath(id: string) {
  return PATHS.editExpense.replace(':id', id);
}

export function staffDetailPath(id: string) {
  return PATHS.staffDetail.replace(':id', id);
}

export function saleDetailPath(id: string) {
  return PATHS.saleDetail.replace(':id', id);
}

export function productDetailPath(id: string) {
  return PATHS.productDetail.replace(':id', id);
}

export function editProductPath(id: string) {
  return PATHS.editProduct.replace(':id', id);
}
