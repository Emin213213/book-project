import {AbstractOauthProvider} from "@/auth/application/services/abstract-oauth-provider";
import {NetworkUser} from "@/auth/domain/value-objects/network-user.vo";
import {OauthProviderEnum} from "@/auth/domain/enum/oauth-provider.enum";
import {Injectable} from "@nestjs/common";
import {Email} from "@/auth/domain/value-objects/email.vo";


@Injectable()
export class GithubOauthProvider extends AbstractOauthProvider {

    constructor() {
        super();
    }

    getProvider(): OauthProviderEnum {
        return OauthProviderEnum.GITHUB;
    }

    async authenticate(): Promise<NetworkUser> {
        return new NetworkUser(
            '',
            new Email(''),
            OauthProviderEnum.GOOGLE,
            new Date(),
        )

    }

    generateUrl(): string {
        return "https://www.githubapis.com/auth/userinfo.email"
    }


}