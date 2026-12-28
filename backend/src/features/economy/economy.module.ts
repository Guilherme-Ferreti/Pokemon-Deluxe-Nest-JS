import { Module } from '@nestjs/common';
import { MoneyService } from './services/money.service.js';

@Module({
  providers: [MoneyService],
  exports: [MoneyService],
})
export class EconomyModule {}
