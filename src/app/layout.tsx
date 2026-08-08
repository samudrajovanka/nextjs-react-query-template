import inter from '@/shared/assets/fonts/inter';
import '@/shared/assets/styles/globals.css';
import Providers from '@/shared/providers';
import generateMetadata from '@/shared/utils/metadata';

export const metadata = generateMetadata();

export default function RootLayout({ children }: React.PropsWithChildren) {
  return (
    <html lang="en">
      <body className={inter.variable}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
