export const metadata = {
  title: 'Journey - حجز النقل',
  description: 'منصة حجز النقل الداخلي في سورية',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
