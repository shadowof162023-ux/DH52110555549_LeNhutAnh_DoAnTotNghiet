import IndexHome from "../Components/Home/IndexHome";
import ProductDetail from "../Components/Product/ProductDetail";
import AccountManagement from "../Components/Account/AccountManagement";
import CartPage from "../Components/Cart/Cart";
import Checkout from "../Components/orders/Checkout";
import OrderHistory from "../Components/orders/OrderHistory"; // 1. Import OrderHistory

export const publicRoute = [
    { path: "/", component: IndexHome },
    { path: "/product/:id", component: ProductDetail },
    { path: "/account", component: AccountManagement },
    { path: "/cart", component: CartPage },
    { path: "/checkout", component: Checkout },
    { path: "/orders", component: OrderHistory }, // 2. Thêm route lịch sử đơn hàng
];