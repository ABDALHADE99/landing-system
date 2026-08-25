export const Collections = {
  PRODUCTS: "products",
  ORDERS: "orders",
  SETTINGS: "settings",
};

export const createProduct = (data) => ({
  name: data.name,
  price: Number(data.price),
  discountPrice: Number(data.discountPrice) || 0,
  imageUrl: data.imageUrl || "",
  createdAt: new Date().toISOString(),
});

export const createOrder = (data) => ({
  customerName: data.customerName,
  phone: data.phone,
  address: data.address,
  productId: data.productId,
  productName: data.productName,
  totalPrice: Number(data.totalPrice),
  status: "جديد",
  createdAt: new Date().toISOString(),
});
