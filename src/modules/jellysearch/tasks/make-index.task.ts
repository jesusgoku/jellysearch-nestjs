import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { MakeIndexService } from '../services/make-index.service';

@Injectable()
export class MakeIndexTask {
  constructor(private readonly makeIndexService: MakeIndexService) {}

  @Cron(CronExpression.EVERY_HOUR, {
    name: 'makeIndex',
    waitForCompletion: true,
  })
  makeIndex() {
    this.makeIndexService.makeIndex();
  }
}
