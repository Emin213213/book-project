import {
    Body,
    Controller,
    Get,
    Headers,
    HttpCode,
    HttpStatus,
    Inject,
    Ip,
    Param,
    ParseEnumPipe,
    Post,
    UseGuards,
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
import {UnnauthorizedResetPasswordDto} from "@/auth/application/input/unnauthorized-reset-password.dto";
import {UnnauthorizedResetAction} from "@/auth/application/actions/auth/unnauthorized-reset.action";
import {AuthResource} from "@/auth/infrastructure/http/customer/resources/auth.resouce";
import {
    ApiBadRequestResponse,
    ApiBearerAuth,
    ApiCreatedResponse,
    ApiNoContentResponse,
    ApiOkResponse,
    ApiOperation,
    ApiParam,
    ApiTags,
    ApiTooManyRequestsResponse,
    ApiUnauthorizedResponse,
    ApiUnprocessableEntityResponse,
} from "@nestjs/swagger";
import {CreateUserDto} from "@/auth/application/input/create-user.dto";
import {CreateUserAction} from "@/auth/application/actions/auth/create-user.action";
import {SendPhoneCodeAction} from "@/auth/application/actions/auth/phone/send-phone-code.action";
import {SendPhoneCodeDto} from "@/auth/application/input/send-phone-code.dto";
import {VerifyPhoneCodeDto} from "@/auth/application/input/verify-phone-code.dto";
import {VerifyPhoneCodeAction} from "@/auth/application/actions/auth/phone/verify-phone-code.action";
import {RequestPhoneChangeAction} from "@/auth/application/actions/auth/phone/request-phone-change.action";
import {RequestPhoneChangeDto} from "@/auth/application/input/request-phone-change.dto";
import {ConfirmPhoneChangeAction} from "@/auth/application/actions/auth/phone/confirm-phone-change.action";
import {ConfirmPhoneChangeDto} from "@/auth/application/input/confirm-phone-change.dto";
import {DomainErrorResource} from "@/common/infrastructure/http/resources/domain-error.resource";
import {ValidationErrorResource} from "@/common/infrastructure/http/resources/validation-error.resource";
import {ForgotPasswordDto} from "@/auth/application/input/forgot-password.dto";
import {ForgotPasswordAction} from "@/auth/application/actions/auth/forgot-password.action";
import {GetCurrentUserAction} from "@/auth/application/actions/auth/get-current-user.action";
import {UserResource} from "@/auth/infrastructure/http/customer/resources/user.resource";
import {LogoutUserAction} from "@/auth/application/actions/auth/logout-user.action";
import {AuthGuard} from "@/auth/infrastructure/http/guards/auth.guard";
import {CurrentUser} from "@/common/infrastructure/decorators/current-user.decorator";
import type {AuthContext} from "@/common/application/auth/auth-context";
import {SkipThrottle, ThrottlerGuard} from "@nestjs/throttler";
import {AUTH_THROTTLERS} from "@/auth/infrastructure/config/auth-throttlers";


@ApiTags('Auth')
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
        @Inject() private readonly forgotPasswordAction: ForgotPasswordAction,
        @Inject() private readonly logoutUserAction: LogoutUserAction,
        @Inject() private readonly requestPhoneChangeAction: RequestPhoneChangeAction,
        @Inject() private readonly confirmPhoneChangeAction: ConfirmPhoneChangeAction,
        @Inject() private readonly getCurrentUserAction: GetCurrentUserAction,
    ) {
    }

    @Post('/register')
    @ApiOperation({
        operationId: 'auth.register',
        summary: 'Register',
        description: `<small>

<!-- theme: info -->
> ## Description
>
> Creates an account and sends an email with a confirmation link.
> No tokens are issued: the user has to sign in separately after registration.

<!-- theme: info -->
> ## Business rules
>
> - The email must not be taken by another user.
> - The email is trimmed and converted to lowercase.
> - The password must be at least 6 characters long.
> - The link from the email is valid for 60 minutes.

<!-- theme: warning -->
> ## Errors
>
> | Code | Status | Reason |
> |---|---|---|
> | \`USER_EMAIL_ALREADY_EXISTS\` | 400 | The email is already taken |
> | \`INVALID_FORMAT_EMAIL\` | 400 | The email format is invalid |

</small>`,
    })
    @ApiCreatedResponse({
        description: 'The account was created and the confirmation email was sent.',
        schema: {
            type: 'object',
            properties: {
                message: {
                    type: 'string',
                    example: 'Registration successful. Check your email to confirm your account.'
                },
            },
            required: ['message'],
        },
    })
    @ApiBadRequestResponse({
        description: 'A business rule was violated.',
        type: DomainErrorResource,
    })
    @ApiUnprocessableEntityResponse({
        description: 'The request body failed validation.',
        type: ValidationErrorResource,
    })
    public async register(@Body() context: CreateUserDto): Promise<{ message: string }> {
        await this.createUserAction.handle(context);

        return {
            message: "Registration successful. Check your email to confirm your account.",
        };
    }

    @Post('/send-phone-code')
    @HttpCode(204)
    @UseGuards(ThrottlerGuard)
    @SkipThrottle({
        [AUTH_THROTTLERS.phoneCode]: true,
    })
    @ApiOperation({
        operationId: 'auth.sendPhoneCode',
        summary: 'Send an SMS sign-in code',
        description: `<small>

<!-- theme: info -->
> ## Description
>
> Sends an SMS with a sign-in code. The code is valid for one minute.
> A repeated request replaces the previous code with a new one.

<!-- theme: info -->
> ## Supported regions
>
> Ukraine (\`UA\`), Poland (\`PL\`), the United States (\`US\`) and the United Kingdom (\`GB\`).

<!-- theme: info -->
> ## Unregistered numbers
>
> This endpoint does not check whether an account exists. If the number is not linked
> to a user, the error is returned by \`/auth/verify-phone-code\`.

<!-- theme: warning -->
> ## Errors
>
> | Code | Status | Reason |
> |---|---|---|
> | \`INVALID_PHONE_NUMBER\` | 400 | The region of the number is disabled in the server settings |
>
> A malformed number is rejected earlier, during validation, with status 422.

</small>`,
    })
    @ApiNoContentResponse({description: 'The code was sent. The response body is empty.'})
    @ApiBadRequestResponse({
        description: 'A business rule was violated.',
        type: DomainErrorResource,
    })
    @ApiUnprocessableEntityResponse({
        description: 'The request body failed validation.',
        type: ValidationErrorResource,
    })
    @ApiTooManyRequestsResponse({description: 'Too many attempts. Try again later.'})
    public async sendPhoneCode(@Body() context: SendPhoneCodeDto): Promise<void> {
        await this.sendPhoneCodeAction.handle(context);
    }


    @Post('/verify-phone-code')
    @UseGuards(ThrottlerGuard)
    @SkipThrottle({
        [AUTH_THROTTLERS.phoneCodeSend]: true,
        [AUTH_THROTTLERS.phoneCodeCooldown]: true,
    })
    @ApiOperation({
        operationId: 'auth.verifyPhoneCode',
        summary: 'Sign in with an SMS code',
        description: `<small>

<!-- theme: info -->
> ## Description
>
> Checks the SMS code, creates a session and returns a token pair.
> Send the code exactly as it appears in the SMS, including the hyphen: \`123-456\`.
> The code is deleted after a successful sign-in.

<!-- theme: warning -->
> ## Errors
>
> | Code | Status | Reason |
> |---|---|---|
> | \`INVALID_PHONE_NUMBER\` | 400 | The number does not match any supported region |
> | \`PHONE_CODE_EXPIRED\` | 400 | The code has expired or was not requested |
> | \`INVALID_PHONE_CODE\` | 400 | The code does not match the one sent |
> | \`USER_NOT_FOUND\` | 400 | The number is not linked to a user |

</small>`,
    })
    @ApiCreatedResponse({description: 'Signed in successfully.', type: AuthResource})
    @ApiBadRequestResponse({
        description: 'A business rule was violated.',
        type: DomainErrorResource,
    })
    @ApiUnprocessableEntityResponse({
        description: 'The request body failed validation.',
        type: ValidationErrorResource,
    })
    @ApiTooManyRequestsResponse({description: 'Too many attempts. Try again later.'})
    public async verifyPhoneCode(
        @Body() context: VerifyPhoneCodeDto,
        @Ip() ip: string,
        @Headers('user-agent') userAgent?: string
    ): Promise<AuthResource> {


        const userResponse = await this.verifyPhoneCodeAction.handle(context, {ip, userAgent})

        return AuthResource.make(userResponse.user, userResponse);

    }


    @Post('/request-phone-change')
    @HttpCode(HttpStatus.NO_CONTENT)
    @UseGuards(AuthGuard, ThrottlerGuard)
    @SkipThrottle({
        [AUTH_THROTTLERS.phoneCode]: true,
    })
    @ApiBearerAuth()
    @ApiOperation({
        operationId: 'auth.requestPhoneChange',
        summary: 'Request a phone number change',
        description: `<small>

<!-- theme: info -->
> ## Description
>
> Sends an SMS with a confirmation code to the new number. The code is valid for one minute.
> The phone number stays unchanged until the code is confirmed by \`/auth/confirm-phone-change\`.

<!-- theme: warning -->
> ## Errors
>
> | Code | Status | Reason |
> |---|---|---|
> | \`INVALID_PHONE_NUMBER\` | 400 | The number does not match any supported region |

</small>`,
    })
    @ApiNoContentResponse({description: 'The code was sent. The response body is empty.'})
    @ApiBadRequestResponse({
        description: 'A business rule was violated.',
        type: DomainErrorResource,
    })
    @ApiUnprocessableEntityResponse({
        description: 'The request body failed validation.',
        type: ValidationErrorResource,
    })
    @ApiUnauthorizedResponse({description: 'The access token is missing, invalid or expired.'})
    @ApiTooManyRequestsResponse({description: 'Too many attempts. Try again later.'})
    public async requestPhoneChange(
        @CurrentUser() auth: AuthContext,
        @Body() context: RequestPhoneChangeDto,
    ): Promise<void> {
        await this.requestPhoneChangeAction.handle(auth.user.id, context);
    }

    @Post('/confirm-phone-change')
    @HttpCode(HttpStatus.NO_CONTENT)
    @UseGuards(AuthGuard, ThrottlerGuard)
    @SkipThrottle({
        [AUTH_THROTTLERS.phoneCodeSend]: true,
        [AUTH_THROTTLERS.phoneCodeCooldown]: true,
    })
    @ApiBearerAuth()
    @ApiOperation({
        operationId: 'auth.confirmPhoneChange',
        summary: 'Confirm a phone number change',
        description: `<small>

<!-- theme: info -->
> ## Description
>
> Checks the SMS code and saves the new phone number for the current user.
> Send the same number as in \`/auth/request-phone-change\` and the code exactly as it appears
> in the SMS, including the hyphen: \`123-456\`. The code is deleted after a successful change.

<!-- theme: warning -->
> ## Errors
>
> | Code | Status | Reason |
> |---|---|---|
> | \`INVALID_PHONE_NUMBER\` | 400 | The number does not match any supported region |
> | \`PHONE_CODE_EXPIRED\` | 400 | The code has expired or was not requested |
> | \`INVALID_PHONE_CODE\` | 400 | The code does not match the one sent |
> | \`USER_PHONE_ALREADY_EXISTS\` | 400 | The number is linked to another user |
> | \`USER_NOT_FOUND\` | 400 | The current user no longer exists |

</small>`,
    })
    @ApiNoContentResponse({description: 'The phone number was changed. The response body is empty.'})
    @ApiBadRequestResponse({
        description: 'A business rule was violated.',
        type: DomainErrorResource,
    })
    @ApiUnprocessableEntityResponse({
        description: 'The request body failed validation.',
        type: ValidationErrorResource,
    })
    @ApiUnauthorizedResponse({description: 'The access token is missing, invalid or expired.'})
    @ApiTooManyRequestsResponse({description: 'Too many attempts. Try again later.'})
    public async confirmPhoneChange(
        @CurrentUser() auth: AuthContext,
        @Body() context: ConfirmPhoneChangeDto,
    ): Promise<void> {
        await this.confirmPhoneChangeAction.handle(auth.user.id, context);
    }

    @Post('/login')
    @ApiOperation({
        operationId: 'auth.login',
        summary: 'Sign in with email and password',
        description: `<small>

<!-- theme: info -->
> ## Description
>
> Checks the email and password, creates a session and returns a token pair.
> Send the access token in the \`Authorization: Bearer <token>\` header.

<!-- theme: info -->
> ## Remember me
>
> \`rememberMe: true\` extends the refresh token lifetime.
> It does not affect the access token lifetime.

<!-- theme: warning -->
> ## Errors
>
> | Code | Status | Reason |
> |---|---|---|
> | \`INVALID_CREDENTIALS\` | 400 | Wrong email or password |
> | \`INVALID_FORMAT_EMAIL\` | 400 | The email format is invalid |

</small>`,
    })
    @ApiCreatedResponse({description: 'Signed in successfully.', type: AuthResource})
    @ApiBadRequestResponse({
        description: 'A business rule was violated.',
        type: DomainErrorResource,
    })
    @ApiUnprocessableEntityResponse({
        description: 'The request body failed validation.',
        type: ValidationErrorResource,
    })
    public async loginByMail(@Body() context: LoginByMailDto, @Ip() ip: string, @Headers('user-agent') userAgent?: string,
    ): Promise<AuthResource> {
        const result = await this.loginByMailAction.handle(context, {
            ip,
            userAgent,
        });

        return AuthResource.make(result.user, result);
    }

    @Get('/current-user')
    @UseGuards(AuthGuard)
    @ApiBearerAuth()
    @ApiOperation({
        operationId: 'auth.getCurrentUser',
        summary: 'Get the current user',
        description: 'Returns the up-to-date profile of the user that the access token belongs to.',
    })
    @ApiOkResponse({description: 'The current user.', type: UserResource})
    @ApiUnauthorizedResponse({description: 'The access token is missing, invalid or expired.'})
    public async getCurrentUser(@CurrentUser() auth: AuthContext): Promise<UserResource> {
        const user = await this.getCurrentUserAction.handle(auth.user.id);

        return UserResource.make(user);
    }

    @Post('/logout')
    @HttpCode(HttpStatus.NO_CONTENT)
    @UseGuards(AuthGuard)
    @ApiBearerAuth()
    @ApiOperation({
        operationId: 'auth.logout',
        summary: 'Sign out of the current session',
        description: `<small>

<!-- theme: info -->
> ## Description
>
> Revokes the session that the access token belongs to.
> After that both the access token and the refresh token of this session stop working.
> Other sessions of the user (other devices) stay active.

<!-- theme: warning -->
> ## Errors
>
> | Status | Reason |
> |---|---|
> | 401 | The \`Authorization\` header is missing, or the session is already revoked or expired |

</small>`,
    })
    @ApiNoContentResponse({description: 'The session was revoked.'})
    @ApiUnauthorizedResponse({description: 'The access token is missing, invalid or expired.'})
    public async logout(@CurrentUser() auth: AuthContext): Promise<void> {
        await this.logoutUserAction.handle(auth);
    }



    @Post('/reset-password')
    @ApiOperation({
        operationId: 'auth.resetPassword',
        summary: 'Set a new password',
        description: `<small>

<!-- theme: info -->
> ## Description
>
> Sets a new password using the token from the password reset email. No authentication is required:
> the user is found by the token.
>
> - The token is single-use and expires 60 minutes after it was issued.
> - On success all active sessions of the user are revoked, so they must sign in again.

<!-- theme: warning -->
> ## Errors
>
> | Code | Status | Reason |
> |---|---|---|
> | \`PASSWORD_CONFIRMATION_MISMATCH\` | 400 | The password and its confirmation do not match |
> | \`PASSWORD_RESET_TOKEN_INVALID\` | 400 | The token is unknown, already used or cancelled |
> | \`PASSWORD_RESET_TOKEN_EXPIRED\` | 400 | The token has expired; request a new email |

</small>`,
    })
    @ApiCreatedResponse({
        description: 'The password was changed.',
        schema: {
            type: 'object',
            properties: {
                message: {type: 'string', example: 'Password has been reset successfully'},
            },
            required: ['message'],
        },
    })
    @ApiBadRequestResponse({
        description: 'A business rule was violated.',
        type: DomainErrorResource,
    })
    @ApiUnprocessableEntityResponse({
        description: 'The request body failed validation.',
        type: ValidationErrorResource,
    })
    public async resetPassword(
        @Body() context: ResetPasswordDto,
    ) {
        await this.resetPasssword.handle(context);

        return {
            message: 'Password has been reset successfully'
        }
    }

    @Post("/forgot-password")
    @ApiOperation({
        operationId: 'auth.forgotPassword',
        summary: 'Request a password reset email',
        description: `<small>

<!-- theme: info -->
> ## Description
>
> Sends an email with a password reset link. No authentication is required.
>
> - The link is valid for 60 minutes and can be used once.
> - While a link is still valid, a new one cannot be requested.

<!-- theme: warning -->
> ## Errors
>
> | Code | Status | Reason |
> |---|---|---|
> | \`USER_NOT_FOUND\` | 400 | No user with this email |
> | \`PASSWORD_RESET_ALREADY_REQUESTED\` | 400 | A valid reset link has already been sent |
> | \`INVALID_FORMAT_EMAIL\` | 400 | The email format is invalid |

</small>`,
    })
    @ApiCreatedResponse({description: 'The reset email was sent. The response has no body.'})
    @ApiBadRequestResponse({
        description: 'A business rule was violated.',
        type: DomainErrorResource,
    })
    @ApiUnprocessableEntityResponse({
        description: 'The request body failed validation.',
        type: ValidationErrorResource,
    })
    public async forgotPassword(@Body() context: ForgotPasswordDto) {
        await this.forgotPasswordAction.handle(context)
    }

    @Post('/unnathorized-password')
    @HttpCode(204)
    @ApiOperation({
        operationId: 'auth.cancelPasswordReset',
        summary: 'Cancel a password reset',
        description: `<small>

<!-- theme: info -->
> ## Description
>
> Revokes a password reset token. Called from the "This wasn't me" link in the email.
> The password and active sessions stay unchanged.

<!-- theme: warning -->
> ## Errors
>
> | Code | Status | Reason |
> |---|---|---|
> | \`USER_NOT_FOUND\` | 400 | The token is unknown or already revoked |

</small>`,
    })
    @ApiNoContentResponse({description: 'The token was revoked. The response body is empty.'})
    @ApiBadRequestResponse({
        description: 'A business rule was violated.',
        type: DomainErrorResource,
    })
    @ApiUnprocessableEntityResponse({
        description: 'The request body failed validation.',
        type: ValidationErrorResource,
    })
    public async unnauthorizedResetPassword(
        @Body() context: UnnauthorizedResetPasswordDto
    ) {
        await this.unnauthorizedResetAction.handle(context);
    }

    @Post('/verification-email-token')
    @ApiOperation({
        operationId: 'auth.verifyEmail',
        summary: 'Confirm email',
        description: `<small>

<!-- theme: info -->
> ## Description
>
> Confirms the email using the token from the message.
> The token is single-use and valid for 60 minutes.

<!-- theme: warning -->
> ## Errors
>
> | Code | Status | Reason |
> |---|---|---|
> | \`VERIFICATION_EMAIL_TOKEN_INVALID\` | 400 | The token is unknown or already used |
> | \`EMAIL_VERIFICATION_TOKEN_EXPIRED\` | 400 | The token has expired |

</small>`,
    })
    @ApiCreatedResponse({
        description: 'The email was confirmed.',
        schema: {
            type: 'object',
            properties: {
                message: {type: 'string', example: 'Verification success'},
            },
            required: ['message'],
        },
    })
    @ApiBadRequestResponse({
        description: 'A business rule was violated.',
        type: DomainErrorResource,
    })
    @ApiUnprocessableEntityResponse({
        description: 'The request body failed validation.',
        type: ValidationErrorResource,
    })
    public async verificationEmailToken(@Body() context: VerifyEmailDto) {
        await this.verificationEmailAction.handle(context)

        return {
            message: 'Verification success'
        }
    }

    @Get('/oauth/:provider/uri')
    @ApiOperation({
        operationId: 'auth.oauthUri',
        summary: 'Get the provider sign-in URL',
        description: `<small>

<!-- theme: info -->
> ## Description
>
> Returns the provider sign-in page URL to redirect the user to.

<!-- theme: warning -->
> Only \`google\` is fully implemented. \`github\` and \`linkedin\` return a placeholder URL.

</small>`,
    })
    @ApiParam({name: 'provider', enum: OauthProviderEnum, example: OauthProviderEnum.GOOGLE})
    @ApiOkResponse({
        description: 'The sign-in page URL.',
        schema: {
            type: 'object',
            properties: {
                uri: {type: 'string', example: 'https://accounts.google.com/o/oauth2/v2/auth?client_id=...'},
            },
            required: ['uri'],
        },
    })
    @ApiBadRequestResponse({description: 'Unknown provider.'})
    public async generateOauthUrl(@Param('provider', new ParseEnumPipe(OauthProviderEnum)) provider: OauthProviderEnum) {
        const oauthProvider = this.registry.getProvider(provider)
        return {
            uri: oauthProvider.generateUrl()
        }
    }

    @Post('/oauth/:provider/confirm')
    @ApiOperation({
        operationId: 'auth.oauthConfirm',
        summary: 'Sign in with a provider',
        description: `<small>

<!-- theme: info -->
> ## Description
>
> Exchanges the provider code for user data, creates a session and returns a token pair.
>
> - If a user with this email exists, they are signed in to that account.
> - Otherwise a new account with a confirmed email is created.

<!-- theme: warning -->
> Only \`google\` is fully implemented. Signing in with \`github\` or \`linkedin\` fails.

<!-- theme: warning -->
> ## Errors
>
> | Code | Status | Reason |
> |---|---|---|
> | \`OAUTH_AUTHENTICATION_ERROR\` | 400 | The provider did not return the required data |
> | \`INVALID_FORMAT_EMAIL\` | 400 | The provider returned an invalid email |

</small>`,
    })
    @ApiParam({name: 'provider', enum: OauthProviderEnum, example: OauthProviderEnum.GOOGLE})
    @ApiCreatedResponse({description: 'Signed in successfully.', type: AuthResource})
    @ApiBadRequestResponse({
        description: 'A business rule was violated.',
        type: DomainErrorResource,
    })
    @ApiUnprocessableEntityResponse({
        description: 'The request body failed validation.',
        type: ValidationErrorResource,
    })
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
