import {IsBoolean, IsNotEmpty, IsOptional, IsString} from "class-validator";
import {ApiProperty, ApiPropertyOptional} from "@nestjs/swagger";


export class VerifyPhoneCodeDto {

  @ApiProperty({example: '+380501234567'})
  @IsString()
  @IsNotEmpty()
  public readonly phone: string;


  @ApiProperty({description: 'The SMS code, including the hyphen.', example: '123-456'})
  @IsString()
  @IsNotEmpty()
  public readonly  code:string

  @ApiPropertyOptional({description: 'Extends the refresh token lifetime.', example: true})
  @IsOptional()
  @IsBoolean()
  public readonly rememberMe?: boolean;

}
