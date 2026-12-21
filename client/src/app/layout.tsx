import "./globals.css";
import type { Metadata } from "next";
import localFont from 'next/font/local';
import ModalsProvider from "@/contexts/modalContext";

const pretendard = localFont({
  src: "../../public/fonts/pretendard/variable/woff2/PretendardVariable.woff2",
  variable: "--font-pretendard",
  weight: "45 920",
})

export const metadata: Metadata = {
  title: "개발자 임대인",
  description: "개발자 임대인의 포트폴리오 입니다.",
};

const themeScript = `try{if(localStorage.getItem("theme")==="light")document.documentElement.dataset.theme="light"}catch{}`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" data-theme="dark" className={pretendard.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans bg-background text-foreground">
        <ModalsProvider>
          {children}
        </ModalsProvider>
      </body>
    </html>
  );
}
