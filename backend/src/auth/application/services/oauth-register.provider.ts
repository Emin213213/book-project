import {OauthProviderEnum} from "@/auth/domain/enum/oauth-provider.enum";
import {AbstractOauthProvider} from "@/auth/application/services/abstract-oauth-provider";
import {Inject, Injectable} from "@nestjs/common";
import {GoogleOauthProvider} from "@/auth/application/services/google-oauth.provider";
import {GithubOauthProvider} from "@/auth/application/services/github-oauth.provider";
import {LinkedinOauthProvider} from "@/auth/application/services/linkedin-oauth.provider";
import {InvalidProviderException} from "@/auth/domain/exceptions/invalid-provider.exception";

@Injectable()
export class OauthRegisterProvider {

    private readonly strategies = new Map<OauthProviderEnum , AbstractOauthProvider>()

    constructor(
        @Inject() googleProvider: GoogleOauthProvider,
        @Inject() githubProvider: GithubOauthProvider,
        @Inject() linkedInProvider: LinkedinOauthProvider
    ) {
        this.strategies.set(googleProvider.getProvider(), googleProvider)
        this.strategies.set(githubProvider.getProvider(), githubProvider)
        this.strategies.set(linkedInProvider.getProvider(), linkedInProvider)
    }

    public getProvider(provider: OauthProviderEnum):AbstractOauthProvider {
        const strategy = this.strategies.get(provider)

        if (!strategy) {
            throw new InvalidProviderException()
        }

        return strategy
    }
}