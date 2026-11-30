import { IsNotEmpty, IsOptional, IsString  } from "class-validator";


export class AdminUpdateUserDto {
  @IsString()
  @IsNotEmpty()
   @IsOptional()
  public readonly firstName?: string;

  @IsString()
  @IsNotEmpty()
   @IsOptional()
  public readonly lastName?: string;
}
