import { Module } from '@nestjs/common';
import { AsyncController } from './async.controller';
import { AsyncService } from './async.service';

@Module({
  controllers: [AsyncController],
  providers: [AsyncService],
})
export class AsyncModule {}
