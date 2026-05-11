import { IsEmail, IsString, IsNumber, IsOptional, IsUrl, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateCustomerDto {
  @ApiProperty({ example: 'george.bluth@yahoo.com.my' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'George' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Bluth' })
  @IsString()
  lastName: string;

  @ApiPropertyOptional({ example: 'https://reqres.in/img/faces/1-image.jpg' })
  @IsOptional()
  @IsUrl()
  photo?: string;

  @ApiProperty({ example: 'West Malaysia', enum: ['East Malaysia', 'West Malaysia'] })
  @IsString()
  @IsIn(['East Malaysia', 'West Malaysia'])
  location: string;

  @ApiProperty({ example: 4000, enum: [4000, 5000] })
  @IsNumber()
  @IsIn([4000, 5000])
  @Type(() => Number)
  productId: number;

  @ApiPropertyOptional({ example: 521.03, default: 0 })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  premiumPaid?: number;
}
