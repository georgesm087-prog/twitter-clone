import "./globals.css";

export const metadata = {
  title: "X clone — Twitter MVP",
  description: "A minimal Twitter/X-style MVP built with Next.js and Prisma.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
