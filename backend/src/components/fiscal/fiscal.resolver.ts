import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { FiscalService } from './fiscal.service';
import { Fiscal } from './entities/fiscal.entity';
import { CreateFiscalInput } from './dto/create-fiscal.input';
import { UpdateFiscalInput } from './dto/update-fiscal.input';

@Resolver(() => Fiscal)
export class FiscalResolver {
  constructor(private readonly fiscalService: FiscalService) {}

  @Mutation(() => Fiscal)
  createFiscal(@Args('createFiscalInput') createFiscalInput: CreateFiscalInput) {
    return this.fiscalService.create(createFiscalInput);
  }

  @Query(() => [Fiscal], { name: 'fiscal' })
  findAll() {
    return this.fiscalService.findAll();
  }

  @Query(() => Fiscal, { name: 'fiscal' })
  findOne(@Args('id', { type: () => Int }) id: number) {
    return this.fiscalService.findOne(id);
  }

  @Mutation(() => Fiscal)
  updateFiscal(@Args('updateFiscalInput') updateFiscalInput: UpdateFiscalInput) {
    return this.fiscalService.update(updateFiscalInput.id, updateFiscalInput);
  }

  @Mutation(() => Fiscal)
  removeFiscal(@Args('id', { type: () => Int }) id: number) {
    return this.fiscalService.remove(id);
  }
}
