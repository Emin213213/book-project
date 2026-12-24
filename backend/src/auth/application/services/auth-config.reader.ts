import {Inject, Injectable} from "@nestjs/common";
import type {ConfigType} from "@nestjs/config";
import type {CountryCode} from "libphonenumber-js";

import {authConfig} from "@/auth/infrastructure/config/auth.config";
import type {AttemptPolicy} from "@/auth/domain/value-objects/attempt-policy";

@Injectable()
export class AuthConfigReader {
    constructor(
        @Inject(authConfig.KEY) private readonly config: ConfigType<typeof authConfig>,
    ) {}

    public accessTokenTtlMs(): number {
        return this.config.token.expiresIn;
    }

    public refreshTokenTtlMs(rememberMe: boolean): number {
        return rememberMe
            ? this.config.token.rememberMeRefreshExpiresIn
            : this.config.token.refreshExpiresIn;
    }

    public getGoogleClientId(): string {
        return this.config.google.clientId;
    }

    public getGoogleSecret(): string {
        return this.config.google.secret;
    }

    public getGoogleCallBackUrl(): string {
        return this.config.google.callbackUrl;
    }


    public getPhoneCodeAttemptPolicy(): AttemptPolicy {
        return this.config.limits.phoneCode;
    }

    public getPhoneCodeSendPolicy(): AttemptPolicy {
        return this.config.limits.phoneCodeSend;
    }

    public getPhoneCodeCooldownMs(): number {
        return this.config.limits.phoneCodeCooldownMs;
    }



    public getPhoneRegions(): readonly CountryCode[] {
        return this.config.phone.regions;
    }

    public getTwilioAccountSid(): string {
        return this.config.twilio.accountSid;
    }

    public getTwilioAuthToken(): string {
        return this.config.twilio.authToken;
    }

    public getTwilioPhoneNumber(): string {
        return this.config.twilio.phoneNumber;
    }

    public  impersonationTtlMs():number {
        return  this.config.impersonation.ttl
    }
}
