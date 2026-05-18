import { NextResponse } from 'next/server';
import { z } from 'zod';

const schema = z.object({
  name: z.string().min(2),
  org: z.string().min(2),
  email: z.string().email(),
  message: z.string().min(10).max(4000),
  hp: z.string().max(0).optional(),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Geçersiz istek.' }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Eksik veya hatalı alan.' }, { status: 400 });
  }

  // Honeypot: if any value is present, silently drop.
  if (parsed.data.hp && parsed.data.hp.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;

  if (!apiKey || !to) {
    // Dev mode: log and accept so the form is testable without backend wiring.
    if (process.env.NODE_ENV !== 'production') {
      console.log('[contact] (dev) message received:', parsed.data);
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: 'İletişim servisi yapılandırılmamış.' }, { status: 500 });
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        from: 'CARVIS <onboarding@resend.dev>',
        to: [to],
        subject: `İletişim · ${parsed.data.org} / ${parsed.data.name}`,
        reply_to: parsed.data.email,
        text: `Ad: ${parsed.data.name}\nKurum: ${parsed.data.org}\nE-posta: ${parsed.data.email}\n\n${parsed.data.message}`,
      }),
    });
    if (!res.ok) {
      const t = await res.text().catch(() => '');
      return NextResponse.json({ error: 'Gönderim başarısız: ' + t.slice(0, 200) }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Bilinmeyen hata' },
      { status: 500 }
    );
  }
}
