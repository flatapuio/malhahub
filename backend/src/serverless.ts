import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

let app: any;

export default async function handler(req: any, res: any) {
  if (!app) {
    const nestApp = await NestFactory.create(AppModule);
    await nestApp.init();
    app = nestApp.getHttpAdapter().getInstance();
  }
  return app(req, res);
}
