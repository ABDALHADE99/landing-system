"use client";

import { useState, useEffect } from "react";
import "@fortawesome/fontawesome-free/css/all.min.css";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [targetDate, setTargetDate] = useState(null);
  const [timeLeft, setTimeLeft] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [orderForm, setOrderForm] = useState({
    customerName: "",
    phone: "",
    address: "",
    productValue: "",
  });
  const [successMessage, setSuccessMessage] = useState("");
  const [orderNumber, setOrderNumber] = useState("");

  // جلب المنتجات والتاريخ
  useEffect(() => {
    fetchProducts();
    fetchTimer();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/products");
      if (!res.ok) throw new Error("فشل جلب المنتجات");
      const data = await res.json();
      setProducts(data);
      // تعيين أول منتج كافتراضي في النموذج
      if (data.length > 0) {
        const first = data[0];
        setSelectedProduct(first);
        setOrderForm((prev) => ({
          ...prev,
          productValue: `${first.name} = ${getDisplayPrice(first)} د.ل`,
        }));
      }
    } catch (error) {
      console.error("خطأ في جلب المنتجات:", error);
    }
  };
const fetchTimer = async () => {
  try {
    const res = await fetch("/api/settings");
    if (!res.ok) throw new Error("فشل جلب الإعدادات");
    const data = await res.json();

    // إذا كان هناك تاريخ صالح، استخدمه
    if (data.targetDate) {
      const dateObj = new Date(data.targetDate);
      if (!isNaN(dateObj.getTime())) {
        setTargetDate(dateObj.getTime());
        return;
      }
    }

    // وإلا، ضع تاريخاً افتراضياً بعد 3 أيام من الآن
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 3);
    setTargetDate(defaultDate.getTime());
  } catch (error) {
    console.error("خطأ في جلب المؤقت:", error);
    // في حالة الخطأ، أيضاً ضع تاريخاً افتراضياً
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 3);
    setTargetDate(defaultDate.getTime());
  }
};

  // العد التنازلي
  useEffect(() => {
    if (!targetDate) return;
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate - now;
      if (distance <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
        clearInterval(interval);
        return;
      }
      const hours = Math.floor(distance / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);
      setTimeLeft({ hours, minutes, seconds });
    }, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  const getDisplayPrice = (product) =>
    product.discountPrice && product.discountPrice < product.price
      ? product.discountPrice
      : product.price;

  // فتح المودال من زر "اطلب الآن" في البطاقة
  const openOrderModal = (product) => {
    setSelectedProduct(product);
    setOrderForm((prev) => ({
      ...prev,
      productValue: `${product.name} = ${getDisplayPrice(product)} د.ل`,
    }));
    setShowModal(true);
    setSuccessMessage("");
  };

  const closeModal = () => {
    setShowModal(false);
    // لا نمسح selectedProduct حتى يبقى المنتج المختار في النموذج السفلي
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setOrderForm({ ...orderForm, [name]: value });
  };

  // تغيير الراديو في النموذج السفلي
  const handleProductChange = (product) => {
    setSelectedProduct(product);
    setOrderForm({
      ...orderForm,
      productValue: `${product.name} = ${getDisplayPrice(product)} د.ل`,
    });
  };

  // دالة إرسال الطلب (تستخدم من المودال والنموذج السفلي معاً)
  const handleSubmitOrder = async (e) => {
    e.preventDefault();

    // التحقق من وجود منتج مختار
    if (!selectedProduct) {
      alert("يرجى اختيار منتج أولاً.");
      return;
    }

    // التحقق من الحقول
    if (!orderForm.customerName || !orderForm.phone || !orderForm.address) {
      alert("يرجى تعبئة جميع الحقول بشكل صحيح.");
      return;
    }

    const orderData = {
      customerName: orderForm.customerName,
      phone: orderForm.phone,
      address: orderForm.address,
      productId: selectedProduct._id,
      productName: selectedProduct.name,
      totalPrice: getDisplayPrice(selectedProduct),
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      if (res.ok) {
        setOrderNumber(`#${Math.floor(100000 + Math.random() * 900000)}`);
        setSuccessMessage(
          "✅ تم استلام طلبك! سيقوم فريقنا بالتواصل معك قريباً.",
        );
        // إعادة تعيين النموذج بعد النجاح
        setOrderForm({
          customerName: "",
          phone: "",
          address: "",
          productValue: orderForm.productValue,
        });
        // إغلاق المودال بعد 3 ثوانٍ
        setTimeout(() => {
          setShowModal(false);
          setSuccessMessage("");
        }, 4000);
      } else {
        alert("❌ حدث خطأ، يرجى المحاولة مرة أخرى.");
      }
    } catch (error) {
      console.error("خطأ في إنشاء الطلب:", error);
      alert("❌ حدث خطأ في الاتصال بالخادم.");
    }
  };

  return (
    <div className="flex justify-center p-5 bg-gradient-to-b from-gray-50 to-gray-100 min-h-screen">
      <div className="main-container">
        {/* الهيدر */}
        <div className="top-header">
          <i className="fas fa-bolt text-white bg-black p-2 rounded-xl"></i>
          عرض اليوم فقط
        </div>

        {/* المنتجات */}
        {products.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
            <i className="fas fa-box-open text-6xl text-gray-300 mb-3"></i>
            <p className="text-gray-500 text-lg">لا توجد منتجات متاحة حالياً</p>
          </div>
        ) : (
          products.map((product) => {
            const displayPrice = getDisplayPrice(product);
            const hasDiscount =
              product.discountPrice && product.discountPrice < product.price;
            const discountPercent = hasDiscount
              ? Math.round((1 - product.discountPrice / product.price) * 100)
              : 0;

            return (
              <div key={product._id} className="product-card-new">
                <div className="product-image-wrap">
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} />
                  ) : (
                    <i className="fas fa-box text-7xl text-gray-300 block py-8"></i>
                  )}
                </div>
                {hasDiscount && (
                  <span className="best-seller-badge">
                    <i className="fas fa-fire"></i> خصم {discountPercent}%
                  </span>
                )}
                <div className="price-tag-new">
                  {displayPrice} <small>د.ل</small>
                </div>
                <button
                  className="btn-order-new"
                  onClick={() => openOrderModal(product)}
                >
                  <i className="fas fa-shopping-cart"></i> اطلب الآن
                </button>
              </div>
            );
          })
        )}

        {/* شريط التوصيل */}
        <div className="delivery-banner-new">
          <i className="fas fa-truck-fast"></i>
          التوصيل بالمجان لجميع مدن ليبيا
        </div>

        {/* طرق الدفع */}
        <div className="payment-section-new">
          <h3>
            <i className="fas fa-wallet"></i> طرق الدفع عند الاستلام
          </h3>
          <div className="method-box-new">
            <div className="method-icon-new" style={{ background: "#e67e22" }}>
              <i className="fas fa-exchange-alt"></i>
            </div>
            <div className="method-details-new">
              <span className="method-title-new">تحويل بنكي / فوري</span>
              <span className="method-desc-new">
                الدفع عبر التطبيقات البنكية عند الاستلام
              </span>
            </div>
            <i
              className="fas fa-check-circle"
              style={{ color: "#2e7d32", fontSize: "20px" }}
            ></i>
          </div>
          <div className="method-box-new">
            <div className="method-icon-new" style={{ background: "#2980b9" }}>
              <i className="fas fa-credit-card"></i>
            </div>
            <div className="method-details-new">
              <span className="method-title-new">بطاقة خدمات (ATM)</span>
              <span className="method-desc-new">
                استخدام البطاقة البنكية عبر جهاز المندوب
              </span>
            </div>
            <i
              className="fas fa-check-circle"
              style={{ color: "#2e7d32", fontSize: "20px" }}
            ></i>
          </div>
          <div className="method-box-new">
            <div className="method-icon-new" style={{ background: "#27ae60" }}>
              <i className="fas fa-money-bill-wave"></i>
            </div>
            <div className="method-details-new">
              <span className="method-title-new">دفع نقداً (كاش)</span>
              <span className="method-desc-new">
                تسليم المبلغ نقداً للمندوب عند الاستلام
              </span>
            </div>
            <i
              className="fas fa-check-circle"
              style={{ color: "#2e7d32", fontSize: "20px" }}
            ></i>
          </div>
        </div>

        {/* العداد الزمني */}
        <div className="timer-section-new">
          <div className="timer-text-new">
            <i className="fas fa-hourglass-half"></i> العروض تنتهي خلال:
          </div>
          <div className="timer-box-new">
            <div className="time-unit-new">
              <span>{String(timeLeft.hours).padStart(2, "0")}</span>
              <label>ساعة</label>
            </div>
            <div className="time-unit-new">
              <span>{String(timeLeft.minutes).padStart(2, "0")}</span>
              <label>دقيقة</label>
            </div>
            <div className="time-unit-new">
              <span>{String(timeLeft.seconds).padStart(2, "0")}</span>
              <label>ثانية</label>
            </div>
          </div>
        </div>

        {/* نموذج الطلب السفلي */}
        <div className="form-wrapper-new" id="orderForm">
          <div className="form-header-new">
            <h4>
              <i className="fas fa-gem" style={{ color: "#fbc02d" }}></i> احجز
              طلبك الآن
            </h4>
            <p>املأ البيانات بدقة وسنقوم بتوصيل الطلب لباب منزلك</p>
          </div>

          <form onSubmit={handleSubmitOrder}>
            <div className="product-selector-new">
              {products.map((product) => {
                const displayPrice = getDisplayPrice(product);
                const label = `${product.name} = ${displayPrice} د.ل`;
                const value = `${product.name} = ${displayPrice} د.ل`;
                return (
                  <label key={product._id} className="product-option-new">
                    <input
                      type="radio"
                      name="product"
                      value={value}
                      checked={orderForm.productValue === value}
                      onChange={() => handleProductChange(product)}
                    />
                    <i
                      className="fas fa-circle"
                      style={{ color: "#e67e22", fontSize: "8px" }}
                    ></i>
                    {label}
                  </label>
                );
              })}
            </div>

            <div className="input-group-new">
              <i className="fas fa-user"></i>
              <input
                type="text"
                name="customerName"
                placeholder="الاسم الثلاثي (مثال: أحمد علي محمد)"
                required
                value={orderForm.customerName}
                onChange={handleInputChange}
              />
            </div>

            <div className="split-row-new">
              <div className="input-group-new" style={{ flex: 0.3 }}>
                <select
                  id="countryCode"
                  className="w-full p-4 pr-12 border border-gray-200 rounded-xl bg-gray-50 focus:border-green-700 focus:ring-4 focus:ring-green-100 outline-none transition"
                >
                  <option value="+218">🇱🇾 +218</option>
                </select>
              </div>
              <div className="input-group-new" style={{ flex: 1 }}>
                <i className="fas fa-phone-alt"></i>
                <input
                  type="tel"
                  name="phone"
                  placeholder="رقم الهاتف"
                  required
                  value={orderForm.phone}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="input-group-new">
              <i className="fas fa-location-dot"></i>
              <input
                type="text"
                name="address"
                placeholder="المدينة / المنطقة"
                required
                value={orderForm.address}
                onChange={handleInputChange}
              />
            </div>

            <button type="submit" className="btn-submit-new">
              <i className="fas fa-paper-plane"></i> إرسال الطلب
            </button>
          </form>
        </div>

        {/* التذييل */}
        <div className="footer-features-new">
          <div className="feature-item-new">
            <i className="fas fa-rotate-left"></i> ضمانة إرجاع
          </div>
          <div className="feature-item-new">
            <i className="fas fa-medal"></i> ضمان الجودة
          </div>
          <div className="feature-item-new">
            <i className="fas fa-hand-holding-dollar"></i> الدفع عند الاستلام
          </div>
          <div className="feature-item-new">
            <i className="fas fa-truck-fast"></i> توصيل مجاني
          </div>
        </div>
      </div>

      {/* ===== المودال ===== */}
      {/* ===== المودال ===== */}
      <div
        className={`modal-overlay-new ${showModal && !successMessage ? "active" : ""}`}
      >
        <div className="modal-box-new">
          <div className="modal-icon-wrap-new">
            <i className="fas fa-check-circle"></i>
          </div>
          <div className="modal-title-new">تأكيد الطلب</div>
          <div className="modal-subtitle-new">المنتج المختار:</div>
          <div className="text-center font-bold text-lg text-green-700 mb-4">
            {selectedProduct ? (
              <>
                {selectedProduct.name} - {getDisplayPrice(selectedProduct)} د.ل
              </>
            ) : (
              "جاري تحميل المنتج..."
            )}
          </div>

          <form onSubmit={handleSubmitOrder}>
            <div className="input-group-new">
              <i className="fas fa-user"></i>
              <input
                type="text"
                name="customerName"
                placeholder="الاسم الكامل"
                required
                value={orderForm.customerName}
                onChange={handleInputChange}
              />
            </div>
            <div className="split-row-new">
              <div className="input-group-new" style={{ flex: 0.3 }}>
                <select className="w-full p-4 pr-12 border border-gray-200 rounded-xl bg-gray-50">
                  <option value="+218">🇱🇾 +218</option>
                </select>
              </div>
              <div className="input-group-new" style={{ flex: 1 }}>
                <i className="fas fa-phone-alt"></i>
                <input
                  type="tel"
                  name="phone"
                  placeholder="رقم الهاتف"
                  required
                  value={orderForm.phone}
                  onChange={handleInputChange}
                />
              </div>
            </div>
            <div className="input-group-new">
              <i className="fas fa-location-dot"></i>
              <input
                type="text"
                name="address"
                placeholder="المدينة / المنطقة"
                required
                value={orderForm.address}
                onChange={handleInputChange}
              />
            </div>
            <button
              type="submit"
              className="btn-submit-new mt-2"
              disabled={!selectedProduct}
            >
              <i className="fas fa-paper-plane"></i> إرسال الطلب
            </button>
          </form>

          <button
            className="mt-3 text-gray-500 hover:text-gray-700 text-sm w-full text-center"
            onClick={closeModal}
          >
            إلغاء
          </button>
        </div>
      </div>
      {/* رسالة نجاح منفصلة */}
      {successMessage && !showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl">
            <div className="text-6xl mb-4">🎉</div>
            <p className="text-xl font-bold text-green-600">{successMessage}</p>
            <p className="text-sm text-gray-500 mt-2">{orderNumber}</p>
          </div>
        </div>
      )}
    </div>
  );
}
