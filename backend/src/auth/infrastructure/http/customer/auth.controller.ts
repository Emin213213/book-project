import {
    Body,
    Controller,
    Get,
    Headers,
    HttpCode,
    Inject,
    Ip,
    Param,
    ParseEnumPipe,
    Post,
    Req,
    UseGuards
} from "@nestjs/common";
import {LoginByMailDto} from "@/auth/application/input/login-by-mail.dto";
import {LoginByMailAction} from "@/auth/application/actions/auth/login-by-mail.action";
import {ResetPasswordDto} from "@/auth/application/input/reset-password.dto";
import {ResetPasswordAction} from "@/auth/application/actions/auth/reset-password.action";
import {VerifycationEmailAction} from "@/auth/application/actions/auth/verifycation-email.action";
import {OauthProviderEnum} from "@/auth/domain/enum/oauth-provider.enum";
import {OauthRegisterProvider} from "@/auth/application/services/oauth-register.provider";
import {ConfirmOauthDto} from "@/auth/application/input/confirm-oauth.dto";
import {ConfirmOauthAction} from "@/auth/application/actions/auth/confirm-oauth.action";
import {VerifyEmailDto} from "@/auth/application/input/verify-email.dto";
import {AuthGuard} from "@/auth/infrastructure/http/guards/auth.guard";
import {AuthenticatedRequestType} from "@/common/infrastructure/http/types/authenticated-request.type";
import {UnnauthorizedResetPasswordDto} from "@/auth/application/input/unnauthorized-reset-password.dto";
import {UnnauthorizedResetAction} from "@/auth/application/actions/auth/unnauthorized-reset.action";
import {AuthResource} from "@/auth/infrastructure/http/customer/resources/auth.resouce";
import {ApiConsumes, ApiCreatedResponse, ApiOperation} from "@nestjs/swagger";
import {CreateUserDto} from "@/auth/application/input/create-user.dto";
import {CreateUserAction} from "@/auth/application/actions/auth/create-user.action";
import {SendPhoneCodeAction} from "@/auth/application/actions/auth/send-phone-code.action";
import {SendPhoneCodeDto} from "@/auth/application/input/send-phone-code.dto";
import {VerifyPhoneCodeDto} from "@/auth/application/input/verify-phone-code.dto";
import {VerifyPhoneCodeAction} from "@/auth/application/actions/auth/verify-phone-code.action";


@Controller('auth')
export class AuthController {
    constructor(
        @Inject() private readonly registry: OauthRegisterProvider,
        @Inject() private readonly resetPasssword: ResetPasswordAction,
        @Inject() private readonly verificationEmailAction: VerifycationEmailAction,
        @Inject() private readonly unnauthorizedResetAction: UnnauthorizedResetAction,
        @Inject() private readonly sendPhoneCodeAction: SendPhoneCodeAction,
        @Inject() private readonly confirmOauthAction: ConfirmOauthAction,
        @Inject() private readonly loginByMailAction: LoginByMailAction,
        @Inject() private readonly createUserAction: CreateUserAction,
        @Inject() private readonly verifyPhoneCodeAction: VerifyPhoneCodeAction,
    ) {
    }

    @Post('/register')
    @ApiConsumes('application/json')
    @ApiOperation({
        operationId: 'auth.register',
        summary: 'Register a user',
        description: 'Creates an account and sends a confirmation email without signing the user in.',
    })
    @ApiCreatedResponse({
        description: 'Account created and confirmation email sent',
        schema: {
            type: 'object',
            properties: {
                message: {
                    type: 'string',
                    example: 'Registration successful. Check your email to confirm your account.',
                },
            },
            required: ['message'],
        },
    })
    public async register(@Body() context: CreateUserDto): Promise<{ message: string }> {
        await this.createUserAction.handle(context);

        return {
            message: "Registration successful. Check your email to confirm your account.",
        };
    }

    @Post('/send-phone-code')
    @HttpCode(204)
    public async sendPhoneCode(@Body() context: SendPhoneCodeDto): Promise<void> {
        await this.sendPhoneCodeAction.handle(context);
    }


    @Post('/verify-phone-code')
    public async verifyPhoneCode(
        @Body() context: VerifyPhoneCodeDto,
        @Ip() ip: string,
        @Headers('user-agent') userAgent?: string
    ): Promise<AuthResource> {


        const userResponse = await this.verifyPhoneCodeAction.handle(context, {ip, userAgent})

        return AuthResource.make(userResponse.user, userResponse);

    }


    @Post('/login')
    public async loginByMail(@Body() context: LoginByMailDto, @Ip() ip: string, @Headers('user-agent') userAgent?: string,
    ): Promise<AuthResource> {
        const result = await this.loginByMailAction.handle(context, {
            ip,
            userAgent,
        });

        return AuthResource.make(result.user, result);
    }

    @UseGuards(AuthGuard)
    @Post('/reset-password')
    public async resetPassword(
        @Req() request: AuthenticatedRequestType,
        @Body() context: ResetPasswordDto,
    ) {
        context.withUser(request.auth.user)
        await this.resetPasssword.handle(context);

        return {
            message: 'Password has been reset successfully'
        }
    }

    @Post('/unnathorized-password')
    @HttpCode(204)
    public async unnauthorizedResetPassword(
        @Body() context: UnnauthorizedResetPasswordDto
    ) {
        await this.unnauthorizedResetAction.handle(context);
    }

    @UseGuards(AuthGuard)
    @Post('/verification-email-token')
    public async verificationEmailToken(@Body() context: VerifyEmailDto) {
        await this.verificationEmailAction.handle(context)

        return {
            message: 'Verification success'
        }
    }

    @Get('/oauth/:provider/uri')
    public async generateOauthUrl(@Param('provider', new ParseEnumPipe(OauthProviderEnum)) provider: OauthProviderEnum) {
        const oauthProvider = this.registry.getProvider(provider)
        return {
            uri: oauthProvider.generateUrl()
        }
    }

    @Post('/oauth/:provider/confirm')
    public async confirmOauth(
        @Body() context: ConfirmOauthDto,
        @Param('provider', new ParseEnumPipe(OauthProviderEnum))
        provider: OauthProviderEnum,
        @Ip() ip: string,
        @Headers('user-agent') userAgent?: string,
    ): Promise<AuthResource> {
        const result = await this.confirmOauthAction.handle(context, provider, {
            ip,
            userAgent,
        });

        return AuthResource.make(result.user, result);
    }
}
