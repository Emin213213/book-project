import {IsNotEmpty, IsString} from "class-validator";
import {ApiProperty} from "@nestjs/swagger";

export class ConfirmOauthDto {

    @ApiProperty({description: 'The authorization code received from the provider.'})
    @IsString()
    @IsNotEmpty()
    code: string

}