import {IsBoolean, IsNotEmpty, IsOptional, MinLength} from "class-validator";
import {Email} from "@/auth/domain/value-objects/email.vo";
import {Transform} from "class-transformer";
import {ApiProperty, ApiPropertyOptional} from "@nestjs/swagger";


export class LoginByMailDto {


    @IsNotEmpty({
        message: 'Введите корректный email'
    })
    @ApiProperty({type: String, format: 'email', example: 'reader@example.com'})
    @Transform(({value}) => new Email(value))
    email: Email;


    @ApiProperty({minLength: 6, example: 'secret123'})
    @MinLength(6)
    @IsNotEmpty({
        message: 'Пароль должен содержать не менее 6 символов'
    })
    public password: string;

    @ApiPropertyOptional({description: 'Extends the refresh token lifetime.', example: true})
    @IsOptional()
    @IsBoolean()
    public readonly rememberMe?: boolean;

}