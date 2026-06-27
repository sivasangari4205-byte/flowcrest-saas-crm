import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class RegisterOrgDto {
  @IsNotEmpty()
  @IsString()
  orgName: string;

  @IsNotEmpty()
  @IsString()
  subdomain: string;

  @IsNotEmpty()
  @IsString()
  ownerName: string;

  @IsEmail()
  ownerEmail: string;

  @IsNotEmpty()
  ownerPassword: string;

  @IsOptional()
  @IsString()
  phone?: string;
}
