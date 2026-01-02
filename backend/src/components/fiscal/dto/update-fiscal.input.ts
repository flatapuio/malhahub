import { CreateFiscalInput } from './create-fiscal.input';
import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
export class UpdateFiscalInput extends PartialType(CreateFiscalInput) {
  @Field(() => Int)
  id: number;
}
