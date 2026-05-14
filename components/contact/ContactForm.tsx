'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';

const schema = z.object({
  name: z.string().min(2, 'Ad gerekli'),
  org: z.string().min(2, 'Kurum gerekli'),
  email: z.string().email('Geçerli bir e-posta girin'),
  message: z.string().min(10, 'En az 10 karakter'),
  hp: z.string().max(0).optional(), // honeypot
});

type FormValues = z.infer<typeof schema>;

export function ContactForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit(async (values) => {
    setStatus('sending');
    setErrorMsg(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.error ?? 'Gönderim başarısız.');
      }
      setStatus('ok');
      reset();
    } catch (e: unknown) {
      setStatus('err');
      setErrorMsg(e instanceof Error ? e.message : 'Bilinmeyen hata');
    }
  });

  const input = 'w-full bg-transparent border hairline px-3 py-2 text-[14px] focus:border-accent focus:outline-none';

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4 max-w-2xl">
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        {...register('hp')}
      />

      <div className="grid md:grid-cols-2 gap-4">
        <label className="block">
          <span className="eyebrow block mb-1">Ad Soyad</span>
          <input className={input} {...register('name')} aria-invalid={!!errors.name} />
          {errors.name && <span className="text-[12px] text-red-500 mt-1 block">{errors.name.message}</span>}
        </label>
        <label className="block">
          <span className="eyebrow block mb-1">Kurum</span>
          <input className={input} {...register('org')} aria-invalid={!!errors.org} />
          {errors.org && <span className="text-[12px] text-red-500 mt-1 block">{errors.org.message}</span>}
        </label>
      </div>

      <label className="block">
        <span className="eyebrow block mb-1">E-posta</span>
        <input type="email" className={input} {...register('email')} aria-invalid={!!errors.email} />
        {errors.email && <span className="text-[12px] text-red-500 mt-1 block">{errors.email.message}</span>}
      </label>

      <label className="block">
        <span className="eyebrow block mb-1">Mesaj</span>
        <textarea rows={6} className={input} {...register('message')} aria-invalid={!!errors.message} />
        {errors.message && <span className="text-[12px] text-red-500 mt-1 block">{errors.message.message}</span>}
      </label>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={status === 'sending'}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-[13px] font-medium border border-fg text-bg bg-fg hover:bg-accent hover:border-accent disabled:opacity-60 transition-colors"
        >
          {status === 'sending' ? 'Gönderiliyor…' : 'Gönder'}
        </button>
        {status === 'ok' && <span className="text-[13px] text-accent">Mesajınız alındı. Teşekkürler.</span>}
        {status === 'err' && <span className="text-[13px] text-red-500">Hata: {errorMsg}</span>}
      </div>
    </form>
  );
}
