"use client";

import { useState, type FormEvent } from "react";
import {
  Clock3,
  Globe2,
  KeyRound,
  LoaderCircle,
  List,
  Plus,
  Send,
  ShieldOff,
} from "lucide-react";

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

type ConsoleResult = {
  status: number | null;
  elapsedMs?: number;
  body: unknown;
  requestUrl?: string;
};

type RequestOverrides = {
  method?: HttpMethod;
  path?: string;
  body?: string;
  token?: string;
};

function isHttpMethod(value: string): value is HttpMethod {
  return value === "GET" || value === "POST" || value === "PUT" || value === "DELETE";
}

function buildRequestUrl(serverAddress: string, path: string): string {
  const base = serverAddress.trim() || window.location.origin;
  const requestPath = path.trim();

  if (!requestPath) {
    throw new Error("İstek yolu boş bırakılamaz.");
  }

  if (/^https?:\/\//i.test(requestPath)) {
    throw new Error("İstek yolu tam URL değil, örneğin /api/tasks olmalıdır.");
  }

  const baseUrl = new URL(base.endsWith("/") ? base : `${base}/`);
  if (baseUrl.protocol !== "http:" && baseUrl.protocol !== "https:") {
    throw new Error("Sunucu adresi http:// veya https:// ile başlamalıdır.");
  }

  return new URL(requestPath.replace(/^\/+/, ""), baseUrl).toString();
}

function statusStyle(status: number | null): string {
  if (status === null) {
    return "border-slate-700 bg-slate-800 text-slate-300";
  }
  if (status >= 200 && status < 300) {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
  }
  if (status >= 400 && status < 500) {
    return "border-amber-500/30 bg-amber-500/10 text-amber-300";
  }
  return "border-red-500/30 bg-red-500/10 text-red-300";
}

export function ApiConsole() {
  const [serverAddress, setServerAddress] = useState("");
  const [token, setToken] = useState("");
  const [method, setMethod] = useState<HttpMethod>("GET");
  const [path, setPath] = useState("/api/tasks");
  const [body, setBody] = useState('{\n  "title": "Konsol deneme görevi"\n}');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ConsoleResult | null>(null);

  async function sendRequest(overrides: RequestOverrides = {}) {
    const requestMethod = overrides.method ?? method;
    const requestPath = overrides.path ?? path;
    const requestBody = overrides.body ?? body;
    const requestToken = overrides.token ?? token;

    let requestUrl: string;
    try {
      requestUrl = buildRequestUrl(serverAddress, requestPath);
    } catch (error) {
      setResult({
        status: null,
        body: {
          error:
            error instanceof Error
              ? error.message
              : "İstek adresi geçersiz.",
        },
      });
      return;
    }

    let parsedBody: unknown;
    if (requestMethod === "POST" || requestMethod === "PUT") {
      if (requestBody.trim()) {
        try {
          parsedBody = JSON.parse(requestBody);
        } catch {
          setResult({
            status: null,
            body: { error: "İstek gövdesi geçerli JSON olmalıdır." },
            requestUrl,
          });
          return;
        }
      }
    }

    const headers = new Headers({ Accept: "application/json" });
    if (requestToken.trim()) {
      headers.set("Authorization", `Bearer ${requestToken.trim()}`);
    }
    if (requestMethod === "POST" || requestMethod === "PUT") {
      headers.set("Content-Type", "application/json");
    }

    setLoading(true);
    const startedAt = performance.now();

    try {
      const response = await fetch(requestUrl, {
        method: requestMethod,
        headers,
        body:
          requestMethod === "POST" || requestMethod === "PUT"
            ? requestBody.trim()
              ? JSON.stringify(parsedBody)
              : undefined
            : undefined,
        signal: AbortSignal.timeout(20_000),
      });
      const responseText = await response.text();
      let responseBody: unknown = responseText;

      if (responseText) {
        try {
          responseBody = JSON.parse(responseText);
        } catch {
          responseBody = responseText;
        }
      }

      setResult({
        status: response.status,
        elapsedMs: Math.round(performance.now() - startedAt),
        body: responseBody,
        requestUrl,
      });
    } catch (error) {
      const message =
        error instanceof TypeError
          ? "Ağ isteği başarısız oldu. Sunucu adresini ve hedef API'nin CORS ayarlarını kontrol edin."
          : error instanceof Error && error.name === "TimeoutError"
            ? "İstek zaman aşımına uğradı."
            : "İstek gönderilemedi. Ağ bağlantısını kontrol edin.";
      setResult({
        status: null,
        elapsedMs: Math.round(performance.now() - startedAt),
        body: { error: message },
        requestUrl,
      });
    } finally {
      setLoading(false);
    }
  }

  function runPreset(
    requestMethod: HttpMethod,
    requestPath: string,
    requestBody: string,
    requestToken?: string,
  ) {
    setMethod(requestMethod);
    setPath(requestPath);
    setBody(requestBody);
    void sendRequest({
      method: requestMethod,
      path: requestPath,
      body: requestBody,
      token: requestToken,
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendRequest();
  }

  const formattedResult =
    result === null
      ? ""
      : typeof result.body === "string"
        ? result.body
        : JSON.stringify(result.body, null, 2);

  return (
    <div className="space-y-7">
      <section>
        <p className="mb-2 text-sm font-semibold text-blue-700">
          İstek oluşturucu
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          API test konsolu
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Kendi API&apos;nizi veya başka bir sunucudaki API&apos;yi doğrudan deneyin.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-950/[0.02] sm:p-6">
        <div className="mb-5">
          <h2 className="font-semibold text-slate-950">Hazır istekler</h2>
          <p className="mt-1 text-sm text-slate-500">
            Sık kullanılan görev API çağrılarını tek tıkla gönderin.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => runPreset("GET", "/api/tasks", "")}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <List aria-hidden="true" size={16} />
            Listele
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() =>
              runPreset(
                "POST",
                "/api/tasks",
                JSON.stringify({ title: "Konsol deneme görevi" }, null, 2),
              )
            }
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <Plus aria-hidden="true" size={16} />
            Görev ekle
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => runPreset("GET", "/api/tasks", "", "")}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <ShieldOff aria-hidden="true" size={16} />
            Anahtarsız dene
          </button>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-950/[0.02] sm:p-6"
        >
          <div className="flex items-center gap-2">
            <Globe2 aria-hidden="true" className="text-blue-700" size={19} />
            <h2 className="font-semibold text-slate-950">İstek ayarları</h2>
          </div>

          <label className="block text-sm font-medium text-slate-700">
            Sunucu adresi
            <input
              type="url"
              value={serverAddress}
              onChange={(event) => setServerAddress(event.target.value)}
              placeholder="Bu uygulamanın adresi (varsayılan)"
              className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
            <span className="mt-1 block text-xs font-normal text-slate-500">
              Boş bırakırsanız bu uygulamanın adresi kullanılır.
            </span>
          </label>

          <label className="block text-sm font-medium text-slate-700">
            API token
            <span className="relative mt-2 block">
              <KeyRound
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />
              <input
                type="password"
                autoComplete="off"
                value={token}
                onChange={(event) => setToken(event.target.value)}
                placeholder="Bearer token değeri"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </span>
          </label>

          <div className="grid gap-4 sm:grid-cols-[130px_minmax(0,1fr)]">
            <label className="text-sm font-medium text-slate-700">
              Metot
              <select
                value={method}
                onChange={(event) => {
                  if (isHttpMethod(event.target.value)) {
                    setMethod(event.target.value);
                  }
                }}
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              >
                {(["GET", "POST", "PUT", "DELETE"] as const).map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-medium text-slate-700">
              İstek yolu
              <input
                type="text"
                required
                value={path}
                onChange={(event) => setPath(event.target.value)}
                placeholder="/api/tasks"
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-mono text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </label>
          </div>

          <label className="block text-sm font-medium text-slate-700">
            JSON istek gövdesi
            <textarea
              value={body}
              onChange={(event) => setBody(event.target.value)}
              rows={7}
              spellCheck={false}
              className="mt-2 w-full resize-y rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-sm leading-6 text-emerald-200 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {loading ? (
              <LoaderCircle
                aria-hidden="true"
                className="animate-spin"
                size={17}
              />
            ) : (
              <Send aria-hidden="true" size={17} />
            )}
            {loading ? "Gönderiliyor..." : "İsteği gönder"}
          </button>
        </form>

        <section
          aria-live="polite"
          className="min-w-0 overflow-hidden rounded-2xl bg-slate-950 shadow-lg shadow-slate-950/10"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-4">
            <h2 className="font-semibold text-white">Yanıt</h2>
            <div className="flex items-center gap-2">
              {result && (
                <span
                  className={`rounded-full border px-2.5 py-1 font-mono text-xs font-semibold ${statusStyle(result.status)}`}
                >
                  {result.status === null ? "Hata" : result.status}
                </span>
              )}
              {result?.elapsedMs !== undefined && (
                <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                  <Clock3 aria-hidden="true" size={13} />
                  {result.elapsedMs} ms
                </span>
              )}
            </div>
          </div>
          {result?.requestUrl && (
            <p className="truncate border-b border-slate-800 px-5 py-3 font-mono text-xs text-slate-400">
              {result.requestUrl}
            </p>
          )}
          <pre className="min-h-72 overflow-auto p-5 font-mono text-xs leading-6 text-emerald-200 sm:text-sm">
            {result
              ? formattedResult || "(Boş yanıt)"
              : "Yanıt burada görünecek. Hazır bir isteği seçin veya isteğinizi oluşturun."}
          </pre>
        </section>
      </div>
    </div>
  );
}
