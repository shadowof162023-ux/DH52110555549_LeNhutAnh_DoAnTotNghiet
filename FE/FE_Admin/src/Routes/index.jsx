import IndexHome from "../Components/Home/IndexHome";
import IndexCategory from "../Components/Categorys/IndexCategory";
import AddCategory from "../Components/Categorys/AddCategory";
import EditCategory from '../Components/Categorys/EditCategory';
import IndexProduct from "../Components/Products/IndexProduct";
import AddProduct from "../Components/Products/AddProduct"; 
import EditProduct from "../Components/Products/EditProduct";
import IndexProductVariant from "../Components/Product-Variants/IndexProductVariant";
import AddProductVariant from "../Components/Product-Variants/AddProductVariant";
import EditProductVariant from "../Components/Product-Variants/EditProductVariant";
import IndexInventory from "../Components/inventory/IndexInventory";
export const publicRoute = [
  { path: "/", component: IndexHome },

  // Trang danh mục
  { path: "/category", component: IndexCategory },
  { path: "/category/add", component: AddCategory },
  { path: '/category/edit/:id', component: EditCategory },

  // --- SẢN PHẨM ---
  { path: "/product", component: IndexProduct },
  { path: "/product/add", component: AddProduct },
  { path: "/product/edit/:id", component: EditProduct },

  // --- BỔ SUNG: BIẾN THỂ SẢN PHẨM ---
  { path: "/product-variants", component: IndexProductVariant },
  { path: "/product-variants/add", component: AddProductVariant },
  { path: "/product-variants/edit/:id", component: EditProductVariant },

  // --- Kho hàng ---
  { path: "/inventory", component: IndexInventory },
];