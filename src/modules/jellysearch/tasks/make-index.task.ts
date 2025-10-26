import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { SchedulerRegistry, CronExpression } from '@nestjs/schedule';
import { MakeIndexService } from '../services/make-index.service';
import type { JellySearchConfig } from '../interfaces/jellysearch-config.interface';
import { JellySearchConfigProvider } from '../providers/jellysearch-config.provider';
import { CronJob } from 'cron';

@Injectable()
export class MakeIndexTask implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MakeIndexService.name);
  private readonly jobName = 'makeIndex';

  constructor(
    private readonly scheduleRegistry: SchedulerRegistry,
    private readonly makeIndexService: MakeIndexService,
    @Inject(JellySearchConfigProvider.provide)
    private readonly jellySearchConfig: JellySearchConfig,
  ) {}

  async onModuleInit() {
    const { indexCronSchedule } = this.jellySearchConfig;

    this.logger.log('Make index on start...');
    await this.makeIndexService.makeIndex();

    if (!indexCronSchedule) return;

    this.logger.log(`Register makeIndex cron with: ${indexCronSchedule}`);

    const job = CronJob.from({
      name: 'makeIndex',
      cronTime: indexCronSchedule,
      onTick: async () => {
        return this.makeIndexService.makeIndex();
      },
      start: true,
      waitForCompletion: true,
    });

    this.scheduleRegistry.addCronJob(this.jobName, job);
  }

  onModuleDestroy() {
    const job = this.scheduleRegistry.getCronJob(this.jobName);

    if (!job) return;

    job.stop();
    this.scheduleRegistry.deleteCronJob(this.jobName);
  }
}
