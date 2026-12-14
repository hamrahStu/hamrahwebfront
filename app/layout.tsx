import type { Metadata } from "next";
import { AuthProvider } from "@/lib/auth";
import { Nav } from "@/components/Nav";
import { DebugPanel } from "@/components/DebugPanel";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hamrah Web - dev console",
  description: "Core functionality test console",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-zinc-50 pb-12 text-zinc-900">
        <AuthProvider>
          <Nav />
          <main className="mx-auto max-w-5xl p-4">{children}</main>
          <DebugPanel />
        </AuthProvider>
      </body>
    </html>
  );
}
