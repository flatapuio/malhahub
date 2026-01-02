import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DashboardModule } from './dashboard/dashboard.module';
import { OrdersModule } from './components/orders/orders.module';
import { PrismaModule } from './prisma/prisma.module';
import { WhatsappModule } from './components/whatsapp/whatsapp.module';
import { FinanceModule } from './components/finance/finance.module';
import { FiscalModule } from './components/fiscal/fiscal.module';

@Module({
  imports: [DashboardModule, OrdersModule, PrismaModule, WhatsappModule, FinanceModule, FiscalModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
