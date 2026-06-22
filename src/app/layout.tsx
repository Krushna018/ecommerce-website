import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { createClient } from "@supabase/supabase-js";
import Script from "next/script";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });

// Initialize Supabase Admin Client for server-side fetching
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export async function generateMetadata(): Promise<Metadata> {
  try {
    const { data } = await supabase
      .from('store_settings')
      .select('meta_title_template, meta_description')
      .eq('id', 'global')
      .single();

    if (data) {
      return {
        title: {
          template: data.meta_title_template.replace('{Page Title}', '%s'),
          default: data.meta_title_template.replace('{Page Title} | ', '').replace(' | {Page Title}', ''),
        },
        description: data.meta_description,
      };
    }
  } catch (error) {
    console.error("Failed to load metadata from database", error);
  }

  // Fallback
  return {
    title: {
      template: "%s | Premium Store",
      default: "Premium Store",
    },
    description: "A production-grade e-commerce platform",
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
  // Fetch tracking IDs
  let gaId = "";
  let fbId = "";
  try {
    const { data } = await supabase
      .from('store_settings')
      .select('ga_tracking_id, fb_pixel_id')
      .eq('id', 'global')
      .single();
      
    if (data) {
      gaId = data.ga_tracking_id || "";
      fbId = data.fb_pixel_id || "";
    }
  } catch (e) {
    // Ignore error
  }

  return (
    <html lang="en">
      <body className={`${inter.variable} ${playfair.variable} antialiased`}>
        {/* Google Analytics */}
        {gaId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){window.dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}');
              `}
            </Script>
          </>
        )}
        
        {/* Facebook Pixel */}
        {fbId && (
          <Script id="facebook-pixel" strategy="afterInteractive">
            {`
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${fbId}');
              fbq('track', 'PageView');
            `}
          </Script>
        )}
        {children}
      </body>
    </html>
  );
}
