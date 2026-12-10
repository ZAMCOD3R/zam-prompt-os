import type { Metadata } from "next";
import "@fontsource/geist/400.css";
import "@fontsource/geist/500.css";
import "@fontsource/geist/600.css";
import "@fontsource/geist/700.css";
import "./globals.css";
export const metadata: Metadata = {
  title: {
    default: "ZAM PromptOS — Turn ideas into better prompts",
    template: "%s · ZAM PromptOS",
  },
  description:
    "A thoughtful workspace to generate, optimize and audit prompts. Clear intent, preserved constraints, and honest verification.",
};
const themeScript = `try{document.documentElement.dataset.theme=localStorage.getItem('zam-theme')==='light'?'light':'dark'}catch{}`;
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
