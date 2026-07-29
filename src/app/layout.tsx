import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Axei AI Vision',
  description: 'Measure your business visibility in AI search.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
