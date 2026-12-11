import RequestClient from "twilio/lib/base/RequestClient";
import type Response from "twilio/lib/http/response";

const TWILIO_API_ORIGIN = "https://api.twilio.com";
// Адрес fake-twilio (контейнер book-shop-fake-twilio публикует порт 3001 на хост)
const FAKE_TWILIO_ORIGIN = "http://localhost:3001";

/**
 * HTTP-клиент Twilio SDK, который перенаправляет запросы с api.twilio.com на fake-twilio.
 * Весь остальной SDK (сериализация, Basic Auth, разбор ошибок в RestException) работает как обычно.
 */
export class FakeTwilioHttpClient extends RequestClient {
  override request<TData>(opts: RequestClient.RequestOptions<TData>): Promise<Response<TData>> {
    return super.request({ ...opts, uri: opts.uri.replace(TWILIO_API_ORIGIN, FAKE_TWILIO_ORIGIN) });
  }
}
