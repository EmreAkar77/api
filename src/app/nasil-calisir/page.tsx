import { BookOpenCheck } from "lucide-react";

const explanations = [
  "API, farklı uygulamaların tanımlı adresler ve kurallar üzerinden veri alışverişi yapmasını sağlayan bir arayüzdür.",
  "Bu projede görevler aynı REST API'ye hem web arayüzünden hem de dış istemcilerden ulaşır.",
  "Token, korumalı görev isteklerinin yetkisini kanıtlayan gizli bir değerdir; uygulama kaynak koduna yazılmaz ve Authorization başlığında Bearer şemasıyla gönderilir.",
  "Sunucu, başlıktaki tokenı gizli ortam değişkenindeki anahtarla karşılaştırır ve eşleşme yoksa veritabanına dokunmadan 401 yanıtı verir.",
  "Hava durumu isteğinde sunucu koordinatları Open-Meteo'ya iletir ve sıcaklık, rüzgar hızı ile güncelleme zamanını geri sunar.",
  "Başka bir öğrencinin API'sini konsolda denerken istek onun sunucusuna gider; konsol dönen durum kodu ve JSON'u gösterir, CORS kapalıysa ağ erişim hatasını bildirir.",
];

export default function HowItWorksPage() {
  return (
    <div className="space-y-7">
      <section>
        <p className="mb-2 text-sm font-semibold text-blue-700">
          Kısa öğrenme notları
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          Nasıl çalışır?
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Görev Defteri API&apos;sinin temel parçaları.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-950/[0.02] sm:p-7">
        <div className="mb-5 flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
          <BookOpenCheck aria-hidden="true" size={21} />
        </div>
        <ol className="space-y-4">
          {explanations.map((sentence, index) => (
            <li key={sentence} className="flex gap-4">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                {index + 1}
              </span>
              <p className="pt-0.5 text-sm leading-7 text-slate-700">
                {sentence}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
