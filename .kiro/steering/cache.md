---
inclusion: fileMatch
fileMatchPattern: ['**/service/*.ts', '**/cache*.ts', '**/config*.ts']
---

# 缓存规范

本项目使用 `@midwayjs/cache-manager` 进行缓存管理，支持内存缓存和 Redis 缓存。

## 核心规则

- `@CoolCache` 装饰器只能在 Service 层使用，禁止在 Controller 中使用
- 缓存时间单位为毫秒（ms）
- 使用 `@InjectClient(CachingFactory, 'default')` 注入缓存实例
- 缓存类型为 `MidwayCache`

## 基础用法

```ts
import { InjectClient, Provide } from '@midwayjs/core';
import { CachingFactory, MidwayCache } from '@midwayjs/cache-manager';

@Provide()
export class UserService {
  @InjectClient(CachingFactory, 'default')
  cache: MidwayCache;

  async invoke(name: string, value: string) {
    // 设置缓存（永久）
    await this.cache.set(name, value);
    // 设置缓存（10秒过期）
    await this.cache.set(name, value, 10 * 1000);
    // 获取缓存
    const data = await this.cache.get(name);
  }
}
```

## 方法级缓存装饰器

适用于不需要频繁更新的数据场景（如：今日推荐、排行榜等）：

```ts
import { Provide } from '@midwayjs/core';
import { CoolCache } from '@cool-midway/core';

@Provide()
export class DemoCacheService {
  // 缓存5秒
  @CoolCache(5000)
  async getRanking() {
    return { data: [] };
  }
}
```

## Redis 配置（v7.1+）

安装依赖：

```bash
pnpm i cache-manager-ioredis-yet --save
```

配置 `src/config/config.default.ts`：

```ts
import { MidwayConfig } from '@midwayjs/core';
import { redisStore } from 'cache-manager-ioredis-yet';

export default {
  cacheManager: {
    clients: {
      default: {
        store: redisStore,
        options: {
          host: '127.0.0.1',
          port: 6379,
          password: '',
          db: 0,
          ttl: 0,
        },
      },
    },
  },
} as unknown as MidwayConfig;
```

## 注意事项

- 敏感数据不要直接缓存，需加密处理
- 合理设置 TTL，避免缓存雪崩
- 缓存 key 命名应有意义且唯一
    },
  },
} as unknown as MidwayConfig;
```

## 使用

`src/modules/demo/controller/open/cache.ts`

```ts
import { DemoCacheService } from "../../service/cache";
import { Inject, Post, Provide, Get, InjectClient } from "@midwayjs/core";
import { CoolController, BaseController } from "@cool-midway/core";
import { CachingFactory, MidwayCache } from "@midwayjs/cache-manager";

/**
 * 缓存
 */
@Provide()
@CoolController()
export class AppDemoCacheController extends BaseController {
  @InjectClient(CachingFactory, "default")
  midwayCache: MidwayCache;

  @Inject()
  demoCacheService: DemoCacheService;

  /**
   * 设置缓存
   * @returns
   */
  @Post("/set")
  async set() {
    await this.midwayCache.set("a", 1);
    // 缓存10秒
    await this.midwayCache.set("a", 1, 10 * 1000);
    return this.ok(await this.midwayCache.get("a"));
  }

  /**
   * 获得缓存
   * @returns
   */
  @Get("/get")
  async get() {
    return this.ok(await this.demoCacheService.get());
  }
}
```

## 方法缓存

有些业务场景，我们并不希望每次请求接口都需要操作数据库，如：今日推荐、上个月排行榜等，数据存储在 redis

框架提供了 `@CoolCache` 方法装饰器，方法设置缓存，让代码更优雅

`src/modules/demo/service/cache.ts`

```ts
import { Provide } from "@midwayjs/core";
import { CoolCache } from "@cool-midway/core";

/**
 * 缓存
 */
@Provide()
export class DemoCacheService {
  // 数据缓存5秒
  @CoolCache(5000)
  async get() {
    console.log("执行方法");
    return {
      a: 1,
      b: 2,
    };
  }
}
```

::: warning
service 主要是处理业务逻辑，`@CoolCache`应该要在 service 中使用，不要在 controller 等其他位置使用
:::
