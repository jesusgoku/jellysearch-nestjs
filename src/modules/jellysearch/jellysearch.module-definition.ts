import { ConfigurableModuleBuilder } from '@nestjs/common';
import { JellySearchModuleOptions } from './interfaces/jellysearch-module-options.interface';

export const {
  ConfigurableModuleClass: JellySearchConfigurableModuleClass,
  MODULE_OPTIONS_TOKEN: JELLYSEARCH_MODULE_OPTIONS_TOKEN,
  ASYNC_OPTIONS_TYPE: JELLYSEARCH_ASYNC_OPTIONS_TYPE,
  OPTIONS_TYPE: JELLYSEARCH_OPTIONS_TYPE,
} = new ConfigurableModuleBuilder<JellySearchModuleOptions>().build();
