import { Module } from '@nestjs/common';
import { FiscalService } from './fiscal.service';
import { FiscalResolver } from './fiscal.resolver';

@Module({
  providers: [FiscalResolver, FiscalService],
})
export class FiscalModule {}
