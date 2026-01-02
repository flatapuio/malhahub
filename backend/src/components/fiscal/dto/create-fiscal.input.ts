import { InputType, Int, Field } from '@nestjs/graphql';

@InputType()
export class CreateFiscalInput {
  @Field(() => Int, { description: 'Example field (placeholder)' })
  exampleField: number;
}
