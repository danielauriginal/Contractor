import { ConfigService } from '@nestjs/config';
import { CacheModuleOptions } from '@nestjs/cache-manager';
import * as redisStore from 'cache-manager-redis-store';

export const redisConfig = (
  configService: ConfigService,
): CacheModuleOptions => {
  const redisUrl = configService.get('REDIS_URL') || 'redis://redis:6379';
  const [, , hostPort] = redisUrl.split('/');
  const [host, port] = hostPort.split(':');

  return {
    store: redisStore as any,
    host: host || 'redis',
    port: parseInt(port) || 6379,
    ttl: 300, // 5 minutes default
    max: 100,
    isGlobal: true,
  };
};
