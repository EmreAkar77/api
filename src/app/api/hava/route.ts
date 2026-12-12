import { errorResponse, jsonApiResponse, optionsResponse } from "@/lib/api/http";
import type { WeatherReport } from "@/lib/weather";

function readCoordinate(
  value: string | null,
  fallback: number,
  minimum: number,
  maximum: number,
): number | null {
  if (value === null) {
    return fallback;
  }

  if (value.trim().length === 0) {
    return null;
  }

  const coordinate = Number(value);
  return Number.isFinite(coordinate) &&
    coordinate >= minimum &&
    coordinate <= maximum
    ? coordinate
    : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function GET(request: Request): Promise<Response> {
  const parameters = new URL(request.url).searchParams;
  const latitude = readCoordinate(parameters.get("latitude"), 39.93, -90, 90);
  const longitude = readCoordinate(parameters.get("longitude"), 32.86, -180, 180);

  if (latitude === null || longitude === null) {
    return errorResponse(
      "Enlem -90 ile 90, boylam -180 ile 180 arasında olmalıdır.",
      400,
    );
  }

  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set("current", "temperature_2m,wind_speed_10m");
  url.searchParams.set("temperature_unit", "celsius");
  url.searchParams.set("wind_speed_unit", "kmh");
  url.searchParams.set("timezone", "UTC");

  try {
    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      console.error("Open-Meteo returned an unsuccessful response.", {
        status: response.status,
      });
      return errorResponse("Hava durumu servisi şu anda yanıt vermiyor.", 502);
    }

    const payload: unknown = await response.json();
    const current =
      isRecord(payload) && isRecord(payload.current) ? payload.current : null;

    if (
      !current ||
      typeof current.time !== "string" ||
      typeof current.temperature_2m !== "number" ||
      !Number.isFinite(current.temperature_2m) ||
      typeof current.wind_speed_10m !== "number" ||
      !Number.isFinite(current.wind_speed_10m)
    ) {
      console.error("Open-Meteo returned an unexpected response shape.");
      return errorResponse("Hava durumu verisi okunamadı.", 502);
    }

    const timestamp = current.time.endsWith("Z")
      ? current.time
      : `${current.time}Z`;
    const updatedAt = new Date(timestamp);
    if (Number.isNaN(updatedAt.getTime())) {
      console.error("Open-Meteo returned an invalid observation time.");
      return errorResponse("Hava durumu zamanı okunamadı.", 502);
    }

    const report: WeatherReport = {
      temperatureCelsius: current.temperature_2m,
      windSpeedKmh: current.wind_speed_10m,
      updatedAt: updatedAt.toISOString(),
    };

    return jsonApiResponse(report);
  } catch (error) {
    console.error("Could not retrieve data from Open-Meteo.", error);
    return errorResponse("Hava durumu servisine ulaşılamadı.", 502);
  }
}

export function OPTIONS(): Response {
  return optionsResponse();
}
