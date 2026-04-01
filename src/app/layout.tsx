import type { Metadata } from "next";
import "./globals.css";
import NavClient from "@/components/NavClient";

export const metadata: Metadata = {
  title: "SEAMLESS PLATFORM — IPS INC.",
  description: "Платформа взаимодействия студии и заказчиков",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className="h-full">
      <body className="min-h-screen flex flex-col" style={{ background: 'var(--bg)', color: 'var(--text)' }}>
        {/* Top bar */}
        <header style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}>
          <div style={{ maxWidth: 1400, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 52 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.15em', color: 'var(--accent)' }}>SEAMLESS</span>
              <span style={{ color: 'var(--border)', fontSize: 11 }}>//</span>
              <span style={{ fontSize: 11, letterSpacing: '0.1em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>IPS INC.</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.1em' }}>ASTRO TECHNOLOGIES</span>
              <span style={{ padding: '2px 10px', border: '1px solid var(--accent)', color: 'var(--accent)', fontSize: 10, fontWeight: 700, letterSpacing: '0.12em' }}>
                ACTIVE
              </span>
            </div>
          </div>
        </header>

        <NavClient />

        <main style={{ flex: 1, maxWidth: 1400, margin: '0 auto', padding: '32px 24px', width: '100%' }}>
          {children}
        </main>

        <footer style={{ borderTop: '1px solid var(--border)', padding: '12px 24px', textAlign: 'center' }}>
          <span style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.15em' }}>
            — CLASSIFIED // ASTRO TECHNOLOGIES —
          </span>
        </footer>
      </body>
    </html>
  );
}
