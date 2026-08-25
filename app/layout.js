import "./globals.css";
import { Cairo } from "next/font/google";
import "@fortawesome/fontawesome-free/css/all.min.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700", "900"],
  display: "swap",
});

export const metadata = {
  title: "تخفيضات حصرية - تسوق الآن",
  description: "أفضل العروض والخصومات في مكان واحد",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" className={cairo.className}>
      <body>{children}</body>
    </html>
  );
}
