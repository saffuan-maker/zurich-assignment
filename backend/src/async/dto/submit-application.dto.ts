import { IsNumber, IsString, IsOptional, IsEmail } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SubmitApplicationDto {
  @ApiProperty({
    description: 'Product ID (4000 for Basic, 5000 for Premium)',
    example: 5000,
  })
  @IsNumber()
  productId: number;

  @ApiProperty({
    description: 'Product name (Basic Plan or Premium Plan)',
    example: 'Premium Plan',
  })
  @IsString()
  productName?: string;

  @ApiProperty({
    description: 'Customer location (East Malaysia or West Malaysia)',
    example: 'East Malaysia',
  })
  @IsString()
  location: string;

  @ApiProperty({
    description: 'Applicant name',
    example: 'Jane Doe',
    required: false,
  })
  @IsOptional()
  @IsString()
  applicantName?: string;

  @ApiProperty({
    description: 'Applicant email',
    example: 'jane@example.com',
    required: false,
  })
  @IsOptional()
  @IsEmail()
  applicantEmail?: string;
}
