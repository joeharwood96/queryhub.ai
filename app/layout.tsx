import { type Metadata } from "next";
import {
  ClerkProvider,
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { headers } from "next/headers";
import { ThemeProvider } from "@/components/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "QueryHub - AI-Powered Revenue Analytics",
  description:
    "Ask questions about your Stripe revenue data in plain English and get AI-powered insights instantly.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Get the current pathname to determine routing
  const headersList = await headers();
  const pathname = headersList.get("x-pathname") || "";
  const isAppRoute = pathname.startsWith("/chat") || pathname.startsWith("/integrations");

  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body
          className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        >
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
            disableTransitionOnChange
          >
            {/* Only show header on landing page */}
            {!isAppRoute && (
              <header className="absolute top-0 left-0 right-0 z-10">
                <div className="flex justify-between items-center p-4 gap-4 h-16 max-w-7xl mx-auto">
                  <SignedIn>
                    <Logo size="sm" href="/" />
                  </SignedIn>
                  <SignedOut>
                    <div></div>
                  </SignedOut>

                  <div className="flex items-center gap-4">
                    <ThemeSwitcher />
                    <SignedOut>
                      <SignInButton>
                        <Button variant="ghost">Sign In</Button>
                      </SignInButton>
                      <SignUpButton>
                        <Button>Sign Up</Button>
                      </SignUpButton>
                    </SignedOut>
                    <SignedIn>
                      <UserButton afterSignOutUrl="/" />
                    </SignedIn>
                  </div>
                </div>
              </header>
            )}
            {children}
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
