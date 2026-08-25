/*
=========================================
Landing Page Script
=========================================
*/

document.addEventListener("DOMContentLoaded", () => {
  // جميع أزرار الطلب
  const orderButtons = document.querySelectorAll(".order-btn");

  orderButtons.forEach((button) => {
    button.addEventListener("click", () => {
      // بيانات المنتج
      const product = {
        name: button.dataset.product,
        price: button.dataset.price,
      };

      // حفظ المنتج مؤقتًا
      localStorage.setItem("selectedProduct", JSON.stringify(product));

      // الانتقال إلى صفحة الطلب
      window.location.href = "order.html";
    });
  });
});
