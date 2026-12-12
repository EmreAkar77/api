"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CloudSun, LoaderCircle, MapPin, RefreshCw, Wind } from "lucide-react";
import type { WeatherReport } from "@/lib/weather";

const cities = [
  { name: "Ankara", latitude: 39.93, longitude: 32.86 },
  { name: "İstanbul", latitude: 41.01, longitude: 28.98 },
  { name: "İzmir", latitude: 38.42, longitude: 27.14 },
  { name: "Antalya", latitude: 36.9, longitude: 30.7 },
  { name: "Eskişehir", latitude: 39.78, longitude: 30.52 },
];

async function fetchWeather(
  latitude: number,
  longitude: number,
): Promise<WeatherReport> {
  const parameters = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
  });
  const response = await fetch(`/api/hava?${parameters.toString()}`);
  const payload: unknown = await response.json();

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      "error" in payload &&
      typeof payload.error === "string"
        ? payload.error
        : "Hava durumu alınamadı.";
    throw new Error(message);
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("temperatureCelsius" in payload) ||
    typeof payload.temperatureCelsius !== "number" ||
    !("windSpeedKmh" in payload) ||
    typeof payload.windSpeedKmh !== "number" ||
    !("updatedAt" in payload) ||
    typeof payload.updatedAt !== "string"
  ) {
    throw new Error("Sunucudan beklenmeyen hava durumu verisi alındı.");
  }

  return {
    temperatureCelsius: payload.temperatureCelsius,
    windSpeedKmh: payload.windSpeedKmh,
    updatedAt: payload.updatedAt,
  };
}

export function WeatherDashboard() {
  const [city, setCity] = useState("Ankara");
  const [latitude, setLatitude] = useState("39.93");
  const [longitude, setLongitude] = useState("32.86");
  const [weather, setWeather] = useState<WeatherReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    fetchWeather(39.93, 32.86)
      .then((report) => {
        if (active) {
          setWeather(report);
          setError(null);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Hava durumu yüklenemedi.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  function chooseCity(value: string) {
    setCity(value);
    const selectedCity = cities.find((item) => item.name === value);
    if (selectedCity) {
      setLatitude(String(selectedCity.latitude));
      setLongitude(String(selectedCity.longitude));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      setWeather(await fetchWeather(Number(latitude), Number(longitude)));
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Hava durumu yüklenemedi.",
      );
    } finally {
      setLoading(false);
    }
  }

  const updatedLabel = weather
    ? new Intl.DateTimeFormat("tr-TR", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(weather.updatedAt))
    : null;

  return (
    <div className="space-y-7">
      <section>
        <p className="mb-2 text-sm font-semibold text-blue-700">
          Open-Meteo · Canlı hava
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          Hava durumu
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Güncel sıcaklık ve rüzgar bilgisini seçtiğiniz konum için görüntüleyin.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-950/[0.02] sm:p-6">
        <form
          onSubmit={handleSubmit}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]"
        >
          <label className="text-sm font-medium text-slate-700">
            Şehir
            <select
              value={city}
              onChange={(event) => chooseCity(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            >
              {cities.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
              <option value="Özel koordinat">Özel koordinat</option>
            </select>
          </label>

          <label className="text-sm font-medium text-slate-700">
            Enlem
            <input
              type="number"
              required
              min="-90"
              max="90"
              step="any"
              value={latitude}
              onChange={(event) => {
                setLatitude(event.target.value);
                setCity("Özel koordinat");
              }}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
          </label>

          <label className="text-sm font-medium text-slate-700">
            Boylam
            <input
              type="number"
              required
              min="-180"
              max="180"
              step="any"
              value={longitude}
              onChange={(event) => {
                setLongitude(event.target.value);
                setCity("Özel koordinat");
              }}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-end rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" size={17} />
            ) : (
              <RefreshCw aria-hidden="true" size={17} />
            )}
            {loading ? "Yükleniyor" : "Güncelle"}
          </button>
        </form>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {weather && (
        <section aria-label={`${city} hava durumu`} className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
            <MapPin aria-hidden="true" size={16} />
            {city}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <article className="rounded-2xl bg-gradient-to-br from-blue-700 to-indigo-800 p-6 text-white shadow-lg shadow-blue-900/10">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-blue-100">
                  Güncel sıcaklık
                </p>
                <CloudSun aria-hidden="true" size={21} />
              </div>
              <p className="mt-7 text-5xl font-semibold tracking-tight">
                {weather.temperatureCelsius.toFixed(1)}
                <span className="ml-1 text-2xl font-medium">°C</span>
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-950/[0.02]">
              <div className="flex items-center justify-between text-slate-600">
                <p className="text-sm font-medium">Rüzgar hızı</p>
                <Wind aria-hidden="true" size={21} />
              </div>
              <p className="mt-7 text-5xl font-semibold tracking-tight text-slate-950">
                {weather.windSpeedKmh.toFixed(1)}
                <span className="ml-2 text-base font-medium text-slate-500">
                  km/sa
                </span>
              </p>
            </article>
          </div>
          {updatedLabel && (
            <p className="text-right text-xs text-slate-500">
              Son güncelleme: {updatedLabel}
            </p>
          )}
        </section>
      )}
    </div>
  );
}
