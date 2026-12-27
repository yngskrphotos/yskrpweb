import type {Metadata} from "next";
import localFont from "next/font/local";
import "./globals.css";
import site from "@/content/site.json";
import {ContentProvider} from "@/components/ContentProvider";
import Shell from "@/components/Shell";
const head=localFont({src:"./fonts/Anton.ttf",weight:"400",variable:"--font-head",display:"swap"});
const body=localFont({src:[{path:"./fonts/WorkSans-Regular.ttf",weight:"400"},{path:"./fonts/WorkSans-Bold.ttf",weight:"700"}],variable:"--font-body",display:"swap"});
const url=process.env.NEXT_PUBLIC_SITE_URL||"https://www.yngskrphotos.com";
export const metadata: Metadata = {
  metadataBase: new URL(url), title: `${site.name} | Photography, UK`, description: site.tagline,
  icons: {
    icon: [
      { url: "/favicon.ico?v=2", sizes: "any" },
      { url: "/brand/icon-192.png?v=2", type: "image/png", sizes: "192x192" },
      { url: "/favicon.webp?v=2", type: "image/webp", sizes: "512x512" }
    ],
    apple: [
      { url: "/brand/apple-touch-icon.png?v=2", sizes: "180x180" }
    ]
  },
  openGraph: { title: `${site.name} | Photography, UK`, description: site.tagline, type: "website", locale: "en_GB", url, images: [{ url: "/brand/social.jpg", width: 1200, height: 630, alt: site.name }] }, twitter: { card: "summary_large_image", images: ["/brand/social.jpg"] }
};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en-GB" className={`${head.variable} ${body.variable}`}><body className="font-body" id="top"><ContentProvider><Shell>{children}</Shell></ContentProvider></body></html>}
