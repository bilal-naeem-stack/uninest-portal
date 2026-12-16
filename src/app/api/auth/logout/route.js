import "./globals.css";
import QueryProvider from "@/components/QueryProvider";

export const metadata = {
  title: "UniNest — Smart University Management System",
  description: "University Portal for Admin, Faculty, and Students",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}