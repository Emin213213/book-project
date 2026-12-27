import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";


export class ConfirmPhoneChangeDto {
    @ApiProperty({ example: "+380501234567" })
    @IsString()
    @IsNotEmpty()
    public readonly phone: string;

    @ApiProperty({ description: "The SMS code, including the hyphen.", example: "123-456" })
    @IsString()
    @IsNotEmpty()
    public readonly code: string;
}