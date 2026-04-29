import { IsEnum, IsISO8601, IsNumber, IsPositive, IsString, Max, MaxLength, MinLength } from 'class-validator';
import { LineItemCategory } from '@clearpay/db';

export class LineItemDto {
  @IsEnum(LineItemCategory)
  category!: LineItemCategory;

  @IsString()
  @MinLength(1)
  @MaxLength(255)
  description!: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(100000)
  amount!: number;

  @IsISO8601({ strict: true })
  incurredOn!: string;
}
