"use client";

import { useState, useEffect } from "react";

export default function AdminPage() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [targetDate, setTargetDate] = useState("");
  const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    discountPrice: "",
    imageUrl: "",
  });
  const [newTimer, setNewTimer] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const resProducts = await fetch("/api/products");
      setProducts(await resProducts.json());

      const resOrders = await fetch("/api/orders");
      setOrders(await resOrders.json());

      const resSettings = await fetch("/api/settings");
      const dataSettings = await resSettings.json();
      if (dataSettings.targetDate) {
        const date = new Date(dataSettings.targetDate);
        const formatted = date.toISOString().slice(0, 16);
        setTargetDate(formatted);
        setNewTimer(formatted);
      }
    } catch (error) {
      console.error("خطأ في جلب البيانات:", error);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProduct),
      });
      if (res.ok) {
        alert("تم إضافة المنتج بنجاح ✅");
        setNewProduct({ name: "", price: "", discountPrice: "", imageUrl: "" });
        fetchData();
      } else {
        alert("حدث خطأ في الإضافة ❌");
      }
    } catch (error) {
      console.error(error);
      alert("خطأ في الاتصال بالخادم");
    }
  };

  const handleUpdateTimer = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetDate: new Date(newTimer).toISOString() }),
      });
      if (res.ok) {
        alert("تم تحديث العدّاد ✅");
        fetchData();
      } else {
        alert("حدث خطأ ❌");
      }
    } catch (error) {
      console.error(error);
      alert("خطأ في الاتصال");
    }
  };

  const downloadPDF = async () => {
    try {
      const html2pdfModule = await import("html2pdf.js");
      const html2pdf = html2pdfModule.default;
      const element = document.getElementById("orders-table");
      if (element) {
        html2pdf()
          .set({
            margin: 10,
            filename: "الطلبات.pdf",
            html2canvas: { scale: 2 },
            jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
          })
          .from(element)
          .save();
      }
    } catch (error) {
      console.error("فشل تحميل PDF:", error);
      alert("حدث خطأ أثناء تحميل المكتبة.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10 font-sans text-gray-800">
      <div className="max-w-6xl mx-auto">
        {/* العنوان */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-800">لوحة التحكم</h1>
          <p className="text-gray-500">إدارة المنتجات والطلبات</p>
        </div>

        {/* إضافة منتج */}
        <div className="bg-white rounded-2xl shadow-md p-6 mb-8 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-700 mb-5">
            إضافة منتج جديد
          </h2>
          <form
            onSubmit={handleAddProduct}
            className="grid grid-cols-1 md:grid-cols-4 gap-4"
          >
            <input
              type="text"
              placeholder="اسم المنتج"
              required
              className="border border-gray-300 rounded-xl p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
              value={newProduct.name}
              onChange={(e) =>
                setNewProduct({ ...newProduct, name: e.target.value })
              }
            />
            <input
              type="number"
              placeholder="السعر الأصلي"
              required
              className="border border-gray-300 rounded-xl p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
              value={newProduct.price}
              onChange={(e) =>
                setNewProduct({ ...newProduct, price: e.target.value })
              }
            />
            <input
              type="number"
              placeholder="السعر بعد التخفيض"
              className="border border-gray-300 rounded-xl p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
              value={newProduct.discountPrice}
              onChange={(e) =>
                setNewProduct({ ...newProduct, discountPrice: e.target.value })
              }
            />
            <input
              type="text"
              placeholder="رابط الصورة (اختياري)"
              className="border border-gray-300 rounded-xl p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
              value={newProduct.imageUrl}
              onChange={(e) =>
                setNewProduct({ ...newProduct, imageUrl: e.target.value })
              }
            />
            <button
              type="submit"
              className="md:col-span-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition"
            >
              رفع المنتج
            </button>
          </form>
        </div>

        {/* ضبط العداد */}
        <div className="bg-white rounded-2xl shadow-md p-6 mb-8 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-700 mb-5">
            ضبط عداد التخفيض
          </h2>
          <form
            onSubmit={handleUpdateTimer}
            className="flex flex-col md:flex-row gap-4 items-end"
          >
            <div className="flex-1 w-full">
              <label className="block text-sm font-semibold text-gray-600 mb-1">
                تاريخ انتهاء العرض
              </label>
              <input
                type="datetime-local"
                required
                className="w-full border border-gray-300 rounded-xl p-3 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none"
                value={newTimer}
                onChange={(e) => setNewTimer(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-8 py-3 rounded-xl transition"
            >
              تحديث العدّاد
            </button>
          </form>
          <p className="text-sm text-gray-500 mt-3">
            التاريخ الحالي المعروض:{" "}
            <span className="font-semibold text-gray-700">
              {targetDate
                ? new Date(targetDate).toLocaleString("ar-EG")
                : "لم يُحدد"}
            </span>
          </p>
        </div>

        {/* الطلبات */}
        <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
          <div className="flex justify-between items-center mb-5 flex-wrap gap-3">
            <h2 className="text-2xl font-bold text-gray-700">
              الطلبات الواردة ({orders.length})
            </h2>
            <button
              onClick={downloadPDF}
              className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-2 rounded-xl transition"
            >
              تحميل PDF
            </button>
          </div>
          <div id="orders-table" className="overflow-x-auto">
            <table className="min-w-full border border-gray-200 rounded-xl text-sm">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="py-3 px-4 text-right">#</th>
                  <th className="py-3 px-4 text-right">الزبون</th>
                  <th className="py-3 px-4 text-right">الهاتف</th>
                  <th className="py-3 px-4 text-right">العنوان</th>
                  <th className="py-3 px-4 text-right">المنتج</th>
                  <th className="py-3 px-4 text-right">السعر</th>
                  <th className="py-3 px-4 text-right">التاريخ</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-8 text-gray-400">
                      لا توجد طلبات
                    </td>
                  </tr>
                ) : (
                  orders.map((order, index) => (
                    <tr
                      key={order._id}
                      className="border-b border-gray-100 hover:bg-gray-50"
                    >
                      <td className="py-3 px-4 text-center font-bold text-gray-500">
                        {index + 1}
                      </td>
                      <td className="py-3 px-4">{order.customerName}</td>
                      <td className="py-3 px-4">{order.phone}</td>
                      <td className="py-3 px-4">{order.address}</td>
                      <td className="py-3 px-4">{order.productName}</td>
                      <td className="py-3 px-4 font-bold text-green-600">
                        {order.totalPrice} د.ل
                      </td>
                      <td className="py-3 px-4 text-xs text-gray-500">
                        {new Date(order.createdAt).toLocaleString("ar-EG")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
