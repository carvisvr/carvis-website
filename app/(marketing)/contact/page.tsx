import type { Metadata } from 'next';
import { ContactForm } from '@/components/contact/ContactForm';

export const metadata: Metadata = {
  title: 'İletişim',
  description: 'CARVIS ekibine ulaşın.',
};

export default function ContactPage() {
  return (
    <section className="container-prose section">
      <div className="max-w-3xl mb-12">
        <div className="eyebrow mb-3">İletişim</div>
        <h1 className="h-section mb-3">Sorular, geri bildirim ve iş birliği</h1>
        <p className="lead">
          Araştırma iş birliği, kurumsal değerlendirme veya teknik bir soru için aşağıdaki formu doldurabilirsiniz.
          Hasta verisi içeren ekleri lütfen bu kanal üzerinden iletmeyin; iletişim sonrası güvenli bir aktarım yolu
          birlikte planlanır.
        </p>
      </div>

      <ContactForm />
    </section>
  );
}
