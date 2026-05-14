# Projeyi arkadaşlarınızla paylaşma

Bu doküman, **projeyi zip'leyip birine gönderdiğinizde** karşı taraf nasıl
yerel olarak çalıştırır onu anlatır. (Sitenin canlı public URL'i için
[DEPLOY.md](DEPLOY.md) dosyasına bakın.)

## Kısa cevap

**Evet, zip'leyip gönderebilirsiniz.** Karşı taraf Windows'ta `start.bat`'a
çift tıkladığında site açılır. Tek ön koşul: **bilgisayarlarında Node.js
yüklü olması** (ücretsiz, https://nodejs.org).

## Zip'i nasıl hazırlarsınız

İki yol var. Hangisini seçtiğiniz ne kadar emek + ne kadar dosya boyutu
arasındaki dengeye bağlı.

### Yol A — Kaynak kodu paylaş (önerilen)

Yaklaşık **3–8 MB**, ama karşı tarafın internet bağlantısı gerekir.

`websitesi` klasörünüzü zip'leyin **ama şunları dışarıda bırakın**:

- `node_modules/` — ~300 MB, gereksiz; `npm install` yeniden indirir
- `.next/` — derleme önbelleği, gereksiz
- `.env.local` — varsa sizin sırlarınız (Resend API key vb.) — **göndermeyin**

#### Komut satırından (PowerShell)

```powershell
cd "C:\Users\ABC-5070\Desktop"
Compress-Archive -Path "websitesi\*" `
  -DestinationPath "carvis-website.zip" `
  -Force
```

PowerShell'in `Compress-Archive` komutu hangi dosyaların dahil edileceğini
şu anki dizinden alır; `node_modules`'u dahil etmemesi için önce o klasörü
yok saymamız gerekiyor. Pratik çözüm: önce klasörü yeniden adlandırıp zip'in
dışında bırakın, sonra geri alın:

```powershell
cd "C:\Users\ABC-5070\Desktop\websitesi"
Rename-Item node_modules _node_modules_temp
Rename-Item .next _next_temp -ErrorAction SilentlyContinue
Compress-Archive -Path * -DestinationPath ..\carvis-website.zip -Force
Rename-Item _node_modules_temp node_modules
Rename-Item _next_temp .next -ErrorAction SilentlyContinue
```

#### Sağ tık menüsünden

Windows Explorer'da `websitesi` klasörünü açın, `node_modules` ve `.next`
klasörlerini geçici olarak başka bir yere taşıyın, ardından klasörün
içindeki dosyaları seçip sağ tık → **7-Zip → Add to archive** veya **Send
to → Compressed (zipped) folder**. Zip oluştuktan sonra geçici klasörleri
geri taşıyın.

### Yol B — Hazır paket (zero-setup, ~350 MB)

Karşı tarafın hiç komut çalıştırması istemiyorsanız `node_modules` dahil
zip'leyin. Karşı taraf sadece `start.bat`'a çift tıklar; `npm install`
adımı atlanır. Tradeoff: zip büyük (~300 MB), e-posta ile zor; WeTransfer
/ Google Drive / OneDrive üzerinden paylaşılmalı.

```powershell
cd "C:\Users\ABC-5070\Desktop"
Compress-Archive -Path "websitesi\*" `
  -DestinationPath "carvis-website-full.zip" `
  -Force
```

## Karşı taraf ne yapacak?

### Birinci kez

1. **Node.js yüklü mü?** Komut satırında `node --version` yazsınlar; bir sürüm
   numarası dönmüyorsa https://nodejs.org adresinden LTS sürümünü kursunlar
   (yaklaşık 30 MB, kurulum 2 dakika).
2. Zip'i istedikleri yere açsınlar (örn. `Belgeler\carvis-website`).
3. Klasörün içindeki **`start.bat`** dosyasına çift tıklasınlar.

### `start.bat` ne yapar?

- `node_modules` var mı kontrol eder, yoksa `npm install` çalıştırır
  (Yol A için ~2 dakika, internet bağlantısı ister; Yol B'de bu adım atlanır)
- `.env.local` dosyasını `.env.example`'dan üretir (yoksa)
- `npm run dev` ile dev sunucusunu başlatır
- Tarayıcıdan `http://localhost:3000` adresine giderler

Pencereyi kapatmak için cmd penceresinde **Ctrl+C** veya pencereyi normal
şekilde kapatabilirler. Sunucu durur.

## Önemli notlar

- **İletişim formu çalışmaz** (Resend API key olmadan). Formu doldurup
  gönderirlerse dev modunda log'a düşer, e-posta gitmez. Bu beklenen
  davranıştır.
- **3D modeller dahildir** — `public/models/*.glb` zip'in içinde olduğu
  için organ atlasları olduğu gibi çalışır.
- **İnternet bağlantısı sadece ilk `npm install` için gerekir** (Yol A).
  Sonrasında site tamamen lokalde çalışır.
- **macOS / Linux'ta** — `start.bat` yerine terminalden:
  ```bash
  cd websitesi
  npm install
  cp .env.example .env.local
  npm run dev
  ```

## Sık karşılaşılan sorunlar

- **"npm install" çok yavaş veya patlıyor:** Şirket / okul ağında firewall
  npm registry'ye erişimi kısıtlamış olabilir. Mobil hotspot veya farklı bir
  ağdan deneyin.
- **Port 3000 dolu:** `start.bat`'ın oluşturduğu sunucu sizden onay
  isteyebilir; "y" deyin, otomatik 3001'e geçer.
- **`start.bat` hızla kapanıyor:** Pencere açık kalır (script `pause` ile
  bekler); kapanıyorsa Node.js kurulu değildir.
