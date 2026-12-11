import { Inject, Injectable } from "@nestjs/common";
import { Twilio } from "twilio";

import { AuthConfigReader } from "@/auth/application/services/auth-config.reader";
import type { SmsSenderInterface } from "@/auth/domain/contracts/sms-sender.interface";
import { ILoggerService } from "@/common/application/services/tokens";
import type { LoggerServiceInterface } from "@/common/domain/contracts/logger.service.interface";
import { FakeTwilioHttpClient } from "@/common/infrastructure/lib/twilio/fake-twilio-http-client";

@Injectable()
export class TwilioService implements SmsSenderInterface {
  private readonly twilioClient: Twilio;

  constructor(
    @Inject() private readonly configReader: AuthConfigReader,
    @Inject(ILoggerService) private readonly logger: LoggerServiceInterface,
  ) {
    this.twilioClient = new Twilio(
      configReader.getTwilioAccountSid(),
      configReader.getTwilioAuthToken(),
      { httpClient: new FakeTwilioHttpClient() },
    );
    this.logger.log("Twilio client initialized.");
  }

  async sendSms(to: string, body: string): Promise<void> {
    await this.twilioClient.messages.create({
      to,
      from: this.configReader.getTwilioPhoneNumber(),
      body,
    });
  }
}
