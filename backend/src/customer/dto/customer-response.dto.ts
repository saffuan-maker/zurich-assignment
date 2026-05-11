import { ApiProperty } from '@nestjs/swagger';

export class CustomerResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'george.bluth@yahoo.com.my' })
  email: string;

  @ApiProperty({ example: 'George' })
  firstName: string;

  @ApiProperty({ example: 'Bluth' })
  lastName: string;

  @ApiProperty({ example: 'https://reqres.in/img/faces/1-image.jpg', nullable: true })
  photo: string;

  @ApiProperty({ example: 'West Malaysia' })
  location: string;

  @ApiProperty({ example: 4000 })
  productId: number;

  @ApiProperty({ example: 521.03 })
  premiumPaid: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
