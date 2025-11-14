export const metadata = {
  title: 'Bowral–Berrima Chat',
  description: 'AI concierge for a Bowral & Berrima weekend.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
