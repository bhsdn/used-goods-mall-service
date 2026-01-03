---
inclusion: fileMatch
fileMatchPattern: ['**/service/**/*.ts', '**/middleware/**/*.ts', '**/controller/**/*.ts']
---

# 异常处理规范

## 核心异常类

框架提供统一的异常类 `CoolCommException`，从 `@cool-midway/core` 导入。

```ts
import { CoolCommException } from '@cool-midway/core';
```

- 默认返回码：1001
- 默认消息：comm fail
- 支持自定义 HTTP 状态码（第二个参数）

## 基本用法

```ts
// 仅自定义消息
throw new CoolCommException('用户不存在');

// 自定义消息 + HTTP 状态码
throw new CoolCommException('登录失效~', 401);
throw new CoolCommException('无权限访问~', 403);
```

## 使用场景

### 1. 业务校验失败（默认状态码 200）

```ts
// 用户校验
if (!user) {
  throw new CoolCommException('用户不存在或已被禁用');
}

// 密码校验
if (user.password !== md5(password)) {
  throw new CoolCommException('账户或密码不正确~');
}

// 角色校验
if (_.isEmpty(roleIds)) {
  throw new CoolCommException('该用户未设置任何角色，无法登录~');
}

// 验证码校验
if (!check) {
  throw new CoolCommException('验证码错误');
}
```

### 2. 认证失败（状态码 401）

```ts
// Token 失效
if (ctx.admin.isRefresh) {
  throw new CoolCommException('登录失效~', 401);
}

// 密码版本不匹配
if (passwordV != ctx.admin.passwordVersion) {
  throw new CoolCommException('登录失效~', 401);
}

// Token 不存在或 SSO 冲突
if (!rToken || (rToken !== token && this.jwtConfig.jwt.sso)) {
  throw new CoolCommException('登录失效或无权限访问~', 401);
}
```

### 3. 权限不足（状态码 403）

```ts
// 无接口权限
if (!perms.includes(url)) {
  throw new CoolCommException('登录失效或无权限访问~', 403);
}
```

### 4. 插件/配置缺失

```ts
if (!this.plugin) {
  throw new CoolCommException('未配置短信插件，请到插件市场下载安装配置');
}
```

### 5. 第三方服务异常

```ts
try {
  const result = await this.wxService.getPhone(code);
} catch (e) {
  throw new CoolCommException('获得手机号失败，请检查配置');
}
```

### 6. Token 刷新失败

```ts
try {
  const info = jwt.verify(refreshToken, this.jwtConfig.secret);
  if (!info['isRefresh']) {
    throw new CoolCommException('token类型非refreshToken');
  }
} catch (e) {
  throw new CoolCommException('刷新token失败，请检查refreshToken是否正确或过期');
}
```

## 规范要求

1. **统一异常类**：所有业务异常必须使用 `CoolCommException`，禁止使用原生 `Error`
2. **中文消息**：异常消息使用中文，简洁明了，末尾可加 `~` 使语气更友好
3. **分层处理**：
   - Service 层：处理业务逻辑异常
   - Middleware 层：处理认证/权限异常
   - Controller 层：不直接抛出异常，由 Service 处理
4. **状态码规范**：
   - 业务校验失败：不传状态码（默认 200，返回码 1001）
   - 认证失败：传 401
   - 权限不足：传 403
5. **异常转换**：捕获第三方异常后，必须转换为 `CoolCommException` 重新抛出
6. **安全考虑**：不要在异常消息中暴露敏感信息（如具体的数据库错误）
