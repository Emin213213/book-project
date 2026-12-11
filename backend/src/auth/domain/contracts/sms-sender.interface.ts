export const SMS_SENDER = Symbol("SMS_SENDER");

export interface SmsSenderInterface {
  sendSms(to: string, body: string): Promise<void>;
}
