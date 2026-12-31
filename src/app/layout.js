import "./globals.css";

export const metadata = {
  title: "Цасан тосгон — өвлийн нууц",
  description: "Өвлийн тосгоноор аялах жижигхэн нууц. Бүх хаалга нээлттэй; цаг өнгөрөхөд шинэ сэжүүр нэмэгдэнэ.",
  openGraph: {
    title: "Цасан тосгон",
    description: "Өвлийн тосгоноор аялах жижигхэн нууц. Бүх хаалга нээлттэй.",
    type: "website",
    locale: "mn_MN",
    siteName: "Цасан тосгон",
  },
  twitter: {
    card: "summary_large_image",
    title: "Цасан тосгон",
    description: "Өвлийн тосгоноор аялах жижигхэн нууц.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="mn">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Serif:wght@400;500;600;700&family=Nunito+Sans:wght@400;600;700;800&display=swap"
          rel="stylesheet"
        />
        <meta name="theme-color" content="#101d28" />
      </head>
      <body>{children}</body>
    </html>
  );
}
