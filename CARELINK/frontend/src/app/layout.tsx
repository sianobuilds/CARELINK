import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CARELINK | Visiting Care Platform",
  description: "방문간호 전문 운영 및 간호사 매칭 플랫폼"
};

export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="ko"><body>{children}</body></html>;
}
