# Görev Defteri API

BTÖ-303 Web Tabanlı Programlama dersi için hazırlanmış Next.js demo uygulaması. Görevler, API ve web arayüzünün birlikte kullanabildiği sunucu belleğinde tutulur; Supabase veya başka bir veritabanı kurulumu gerekmez.

> **Demo verisi geçicidir.** Uygulama yeniden başlatıldığında örnek görevler baştan yüklenir ve eklenen değişiklikler kaybolur. Vercel'de sunucu örnekleri belleği paylaşmadığından kalıcı/ortak görev deposu olarak kullanılamaz.

## Teknolojiler

- Next.js 16 App Router ve TypeScript
- Tailwind CSS ve Lucide React
- Next.js Route Handlers ve Server Actions
- Open-Meteo hava durumu servisi
- Vercel

## Yerel çalıştırma

Gereksinimler: Node.js 20.9 veya üzeri ve npm.

```bash
npm ci
```

Web görev defteri, API tokenı veya veritabanı ayarı olmadan çalışır. Korumalı REST uç noktalarını denemek için proje kökünde `.env.local` oluşturup bir API anahtarı tanımlayın:

```dotenv
API_KEY=buraya-kendinize-ait-bir-token-yazin
```

`API_KEY` yalnızca sunucu tarafında okunur. Gerçek/gizli değerleri Git'e eklemeyin veya `NEXT_PUBLIC_` değişkeni olarak tanımlamayın; `.env.local` zaten `.gitignore` içindedir. `.env.example` boş bir değişken şablonudur.

Geliştirme sunucusunu başlatın:

```bash
npm run dev
```

Uygulamayı [http://localhost:3000](http://localhost:3000) adresinde açın.

Kalite kontrolleri:

```bash
npm run lint
npm run typecheck
npm run build
```

## Sayfalar

- `/` — örnek görevleri ekleme, tamamlama ve silme
- `/konsol` — bu uygulamanın veya başka bir sunucunun API'sini test etme
- `/hava` — şehir/koordinat seçimi ile hava durumu
- `/nasil-calisir` — API, token ve harici servisler hakkında öğrenme notları

## REST API

Korumalı görev uç noktaları tokenı yalnızca `Authorization: Bearer <API_KEY>` başlığından kabul eder. URL parametresindeki token kabul edilmez. `OPTIONS` token istemeden 204 döner; API yanıtlarında CORS başlıkları bulunur.

| Metot | Adres | Açıklama |
| --- | --- | --- |
| `GET` | `/api/ping` | Token gerektirmeyen sağlık kontrolü |
| `GET` | `/api/tasks` | Görevleri listele |
| `GET` | `/api/tasks/:id` | Tek görev |
| `POST` | `/api/tasks` | `{"title":"Görev adı"}` ile görev oluştur |
| `PUT` | `/api/tasks/:id` | `{"title":"Yeni ad","done":true}` alanlarını güncelle |
| `DELETE` | `/api/tasks/:id` | Görevi sil |
| `GET` | `/api/hava?latitude=39.93&longitude=32.86` | Open-Meteo'dan sıcaklık ve rüzgar |

Örnek istekler:

```bash
curl.exe -i http://localhost:3000/api/ping
curl.exe -i -H "Authorization: Bearer <API_KEY>" http://localhost:3000/api/tasks
curl.exe -i "http://localhost:3000/api/hava?latitude=39.93&longitude=32.86"
```

`/konsol` sayfasında sunucu adresini ve API tokenını girebilirsiniz. Token istek sırasında Authorization başlığında gönderilir ve uygulama tarafından kalıcı olarak saklanmaz.

## Vercel demo dağıtımı

1. Projeyi kendi GitHub deposunuza gönderin ve Vercel'de içe aktarın.
2. Korumalı görev API'sini kullanacaksanız Vercel **Settings → Environment Variables** bölümünde `API_KEY` tanımlayın.
3. Deploy edin; `/api/ping`, `/konsol` ve `/hava` uçlarını kontrol edin.

Vercel dağıtımı arayüz/API akışını göstermek içindir. Bellek içi görev verisi dağıtımlar arasında, sunucu yeniden başlatmalarında veya farklı Vercel örnekleri arasında saklanmaz/paylaşılmaz. Bu nedenle bu sürüm kalıcı veri gereksinimi olan gerçek kullanım için uygun değildir.

## GitHub'a gönderme

Projede `.env.local`, `node_modules`, `.next` ve Vercel çıktıları `.gitignore` ile dışarıda tutulur. Push öncesi:

```bash
npm run lint
npm run typecheck
npm run build
git status
```

GitHub deposunu oluşturduktan sonra uzak adresini `git remote add origin <depo-adresi>` ile ekleyip kendi dalınızı push edin.
