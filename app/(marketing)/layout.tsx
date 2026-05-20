import { Nav } from '@/components/site/Nav';
import { Footer } from '@/components/site/Footer';
import { PageTransition } from '@/components/site/PageTransition';
import { AmbientBackground } from '@/components/site/AmbientBackground';

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AmbientBackground />
      <Nav />
      <main>
        <PageTransition>{children}</PageTransition>
      </main>
      <Footer />
    </>
  );
}
