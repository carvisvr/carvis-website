import { Nav } from '@/components/site/Nav';
import { Footer } from '@/components/site/Footer';
import { PageTransition } from '@/components/site/PageTransition';

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <main>
        <PageTransition>{children}</PageTransition>
      </main>
      <Footer />
    </>
  );
}
