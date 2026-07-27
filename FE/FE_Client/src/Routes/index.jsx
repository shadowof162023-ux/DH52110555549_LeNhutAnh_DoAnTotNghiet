import IndexHome from "../Components/Home/IndexHome";
import ProductDetail from "../Components/Product/ProductDetail";
import AccountManagement from "../Components/Account/AccountManagement";// Import component quản lý tài khoản

export const publicRoute = [
  { path: "/", component: IndexHome },
  { path: "/product/:id", component: ProductDetail },
  { path: "/account", component: AccountManagement }, // Thêm route cho trang account
];