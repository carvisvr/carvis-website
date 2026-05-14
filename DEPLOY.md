# CARVIS Websitesi — Deploy Rehberi

Site şu an yalnızca **localhost**'ta çalışıyor. Public bir URL almak için aşağıdaki üç adımı sırayla uygulayın.

> **Önemli:** `C:\Users\ABC-5070\Desktop\websitesi` klasörü kendi başına bir git repo değil; kullanıcı home dizininizdeki başka bir repo'nun içinde duruyor. **Bu klasörü ayrı bir repo yapmadan push etmeyin** — yoksa tüm `C:\Users\ABC-5070` içeriği GitHub'a gider.

---

## Adım 1 — Local git repo hazırlığı

Cmd veya PowerShell'i açıp şunları sırayla çalıştırın:

```bat
cd /d "C:\Users\ABC-5070\Desktop\websitesi"
git init
git checkout -b main
git add .
git commit -m "Initial CARVIS website"
```

Sonunda `git status` çıktısı **"nothing to commit, working tree clean"** demeli.

`.gitignore` zaten doğru ayarlı: `node_modules`, `.env.local`, `.next/` push edilmez.

---

## Adım 2 — GitHub'a push

1. https://github.com/new — repo adı `carvis-website`, **Private** seçin (Public da olabilir; bu bir tanıtım sitesidir, gizli veri içermez).
   - **README/license/.gitignore eklemeyin.** Boş repo açın.
2. GitHub size talimat verir; şu iki satırı çalıştırın (KULLANICI_ADINIZI değiştirin):

   ```bat
   git remote add origin https://github.com/KULLANICI_ADINIZ/carvis-website.git
   git push -u origin main
   ```

---

## Adım 3 — Vercel'e bağlama

1. https://vercel.com → giriş yapın (GitHub veya Google ile, ücretsiz hesap)
2. **Add New… → Project**
3. GitHub'ı yetkilendirin (ilk seferde sorar) → repo listesinden `carvis-website`'i seçin → **Import**
4. Ayarlar ekranı:
   - **Framework Preset:** Next.js (otomatik algılanır, dokunmayın)
   - **Build Command:** boş bırakın (varsayılan: `next build`)
   - **Output Directory:** boş bırakın
   - **Install Command:** boş bırakın
5. **Environment Variables** (yalnızca iletişim formu kullanılacaksa gerekli — sonra eklenebilir):

   | Key | Değer | Açıklama |
   |---|---|---|
   | `RESEND_API_KEY` | `re_...` | https://resend.com → API Keys |
   | `CONTACT_TO_EMAIL` | `siz@domain.com` | form gönderimleri buraya gelir |
   | `NEXT_PUBLIC_SITE_URL` | `https://carvis-website-xxx.vercel.app` veya özel domain | metadata, sitemap, OG |

   Boş bırakırsanız site açılır ama `/contact` formu production'da 500 verir.

6. **Deploy** → ~2 dakika sonra URL hazır: `https://carvis-website-xxx.vercel.app`

**Local olmaktan tam bu anda çıkıyor.** Bu URL'yi herkes açabilir.

---

## Sonraki güncellemeler

Bu kurulum bir kez yapıldıktan sonra **her `git push` otomatik deploy olur.** Vercel projeyi izler, push'a 30-60 sn içinde build başlar.

```bat
git add .
git commit -m "şu değişiklik"
git push
```

Production sürümü Vercel "Deployments" sekmesinde tarihçe halinde kalır; gerekirse eski bir sürüme tek tıkla rollback yapılır.

`deploy.bat` (Vercel CLI yolu) GitHub'sız hızlı bir kerelik deploy içindi — GitHub bağladıktan sonra ihtiyacınız yok, silebilirsiniz.

---

## Özel domain bağlama (carvis.health gibi)

Public URL canlı olduktan sonra:

1. **Domain alın** — Namecheap, Cloudflare Registrar, GoDaddy vb.
2. Vercel Dashboard → **Project → Settings → Domains → Add** → domain adını girin
3. Vercel size A kaydı veya CNAME değerleri verir → bunları registrar'ın DNS panelinde girin
4. SSL sertifikası otomatik (Let's Encrypt)
5. ~10 dakika içinde `https://carvis.health` HTTPS dahil hazır

---

## Hata durumunda

- **Build Vercel'de patlarsa:** Önce lokalde `npm run build` çalıştırın (veya `build-and-preview.bat`); aynı hatayı orada da görmelisiniz. Lokalde geçen build, Vercel'de de geçer.
- **Public URL açıldı ama görsel/3D bozuk:** Tarayıcı konsolunu açın (F12); 404 alan asset (örn. `.glb`) yolu yanlış olabilir.
- **GitHub push reddedilirse "remote contains work that you do not have locally":** Boş repo açtığınızdan emin olun; README/lisans eklediyseniz `git pull origin main --rebase --allow-unrelated-histories` ile birleştirin.
