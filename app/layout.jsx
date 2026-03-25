import "./globals.css";

export const metadata = {
  title: "PromptLab AI — Prompt Engineering & Evaluation Platform",
  description:
    "Test, compare, and evaluate prompt variations side-by-side with AI-powered scoring.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
