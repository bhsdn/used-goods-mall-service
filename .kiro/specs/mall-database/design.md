# 设计文档

## 概述

本设计文档描述二手商城数据库实体的技术实现方案。基于 cool-admin-midway 框架 v8.x，使用 TypeORM 进行 ORM 映射，数据库为 PostgreSQL。所有实体继承框架的 BaseEntity 基类，遵循框架的命名规范和最佳实践。所有表名使用 `yh_` 前缀。

## 架构

### 模块划分

根据 cool-admin-midway 框架的现有结构，采用以下策略：

1. **复用框架已有模块**：在现有模块基础上扩展字段
2. **创建新模块**：框架没有的业务功能创建新模块

#### 复用现有模块

| 框架模块 | 现有表    | 扩展方案                               |
| -------- | --------- | -------------------------------------- |
| user     | user_info | 扩展字段：省市区、实名认证、封禁状态等 |

#### 新建模块

```text
src/modules/
├── goods/                        # 商品模块（新建）
│   ├── config.ts
│   └── entity/
│       ├── info.ts               # 商品信息 (yh_goods)
│       ├── image.ts              # 商品图片 (yh_goods_images)
│       ├── param.ts              # 商品参数 (yh_goods_params)
│       └── audit.ts              # 审核记录 (yh_goods_audit_logs)
│
├── member/                       # 会员模块（新建）
│   ├── config.ts
│   └── entity/
│       ├── type.ts               # 会员类型 (yh_member_types)
│       ├── info.ts               # 用户会员 (yh_user_memberships)
│       └── log.ts                # 会员变更记录 (yh_membership_logs)
│
├── merchant/                     # 商家认证模块（新建）
│   ├── config.ts
│   └── entity/
│       └── info.ts               # 商家认证 (yh_merchant_certifications)
│
├── category/                     # 分类模块（新建）
│   ├── config.ts
│   └── entity/
│       ├── info.ts               # 分类信息 (yh_categories)
│       ├── brand.ts              # 品牌 (yh_brands)
│       └── param.ts              # 分类参数 (yh_category_params)
│
├── interact/                     # 交互模块（新建）
│   ├── config.ts
│   └── entity/
│       ├── unlock.ts             # 解锁记录 (yh_unlock_records)
│       ├── favorite.ts           # 收藏 (yh_favorites)
│       ├── history.ts            # 浏览历史 (yh_view_history)
│       └── follow.ts             # 关注 (yh_follows)
│
├── message/                      # 消息模块（新建）
│   ├── config.ts
│   └── entity/
│       ├── system.ts             # 系统消息 (yh_system_messages)
│       └── private.ts            # 私信 (yh_private_messages)
│
├── finance/                      # 财务模块（新建）
│   ├── config.ts
│   └── entity/
│       ├── recharge.ts           # 充值记录 (yh_recharge_records)
│       └── consume.ts            # 消费记录 (yh_consume_records)
│
├── report/                       # 举报模块（新建）
│   ├── config.ts
│   └── entity/
│       ├── info.ts               # 举报 (yh_reports)
│       └── appeal.ts             # 申诉 (yh_appeals)
│
├── operation/                    # 运营模块（新建）
│   ├── config.ts
│   └── entity/
│       ├── banner.ts             # 轮播图 (yh_banners)
│       ├── activity.ts           # 活动 (yh_activities)
│       ├── invitation.ts         # 邀请记录 (yh_invitation_records)
│       ├── config.ts             # 系统配置 (yh_system_configs)
│       └── sensitive.ts          # 敏感词 (yh_sensitive_words)
│
└── content/                      # 内容模块（新建）
    ├── config.ts
    └── entity/
        ├── help.ts               # 帮助文章 (yh_help_articles)
        └── feedback.ts           # 意见反馈 (yh_feedbacks)
```

### 表命名规范

- 所有表使用 `yh_` 前缀（用于区分项目业务表）
- 实体类命名：`表名 + Entity`，如 `GoodsEntity`、`MemberTypeEntity`（不加 Yh 前缀）

## 组件和接口

### BaseEntity 基类

框架提供的基类，位于 `src/modules/base/entity/base.ts`，包含以下字段：

- `id`: number - 主键，自增（使用 `@PrimaryGeneratedColumn('increment')`）
- `createTime`: Date - 创建时间（带索引，使用 varchar 类型存储，通过 transformer 转换）
- `updateTime`: Date - 更新时间（带索引，使用 varchar 类型存储，通过 transformer 转换）
- `tenantId`: number - 租户 ID（可选，带索引）

框架还提供了两个转换器：

- `transformerTime`: 用于时间字段的格式化转换
- `transformerJson`: 用于 JSON 字段的序列化/反序列化

### 字段类型映射

| 数据库设计类型 | TypeORM 类型          | TypeScript 类型 | 说明                      |
| -------------- | --------------------- | --------------- | ------------------------- |
| bigint         | bigint                | number          | 用于金额等大数值字段      |
| varchar(n)     | varchar, length: n    | string          | 指定长度的字符串          |
| text           | text                  | string          | 长文本内容                |
| smallint       | smallint              | number          | 状态、类型等枚举值        |
| int            | int                   | number          | 普通整数                  |
| boolean        | boolean               | boolean         | 布尔值                    |
| timestamp      | varchar (transformer) | Date            | 使用 transformerTime 转换 |
| jsonb          | json (transformer)    | object/array    | 使用 transformerJson 转换 |

## 数据模型

### 1. 用户模块（扩展现有 user 模块）

#### 1.1 UserInfoEntity（扩展）

表名：`user_info`（框架已有，扩展字段）

现有字段（保留）：
| 字段 | 类型 | 说明 |
|-----|------|-----|
| unionid | string | 登录唯一 ID |
| avatarUrl | string | 头像 |
| nickName | string | 昵称 |
| phone | string | 手机号，唯一索引 |
| gender | number | 性别 |
| status | number | 状态 |
| loginType | number | 登录方式 |
| password | string | 密码 |
| description | string | 介绍 |

扩展字段（新增）：
| 字段 | 类型 | 说明 |
|-----|------|-----|
| province | string | 省 |
| city | string | 市 |
| district | string | 区 |
| isVerified | boolean | 是否实名认证 |
| realName | string | 真实姓名 |
| idCard | string | 身份证号 |
| banReason | string | 封禁原因 |
| banTime | Date | 封禁时间 |
| registerTime | Date | 注册时间 |
| lastLoginTime | Date | 最后登录时间 |

#### 1.2 MemberTypeEntity

表名：`yh_member_types`（member 模块）

| 字段         | 类型   | 说明                   |
| ------------ | ------ | ---------------------- |
| name         | string | 名称（月卡/季卡/年卡） |
| price        | number | 价格（分），bigint     |
| durationDays | number | 有效天数               |
| viewCount    | number | 查看次数               |
| description  | string | 描述                   |
| sort         | number | 排序                   |
| status       | number | 状态：0 禁用 1 启用    |

#### 1.3 UserMembershipEntity

表名：`yh_user_memberships`（member 模块）

| 字段         | 类型   | 说明              |
| ------------ | ------ | ----------------- |
| userId       | number | 用户 ID，唯一索引 |
| memberTypeId | number | 会员类型 ID，索引 |
| expireTime   | Date   | 到期时间          |
| remainCount  | number | 剩余查看次数      |
| totalCount   | number | 总次数            |

#### 1.4 MembershipLogEntity

表名：`yh_membership_logs`（member 模块）

| 字段         | 类型   | 说明                                                 |
| ------------ | ------ | ---------------------------------------------------- |
| userId       | number | 用户 ID，索引                                        |
| type         | number | 类型：1 开通 2 续费 3 赠送次数 4 延长时效 5 消耗次数 |
| memberTypeId | number | 会员类型 ID                                          |
| beforeLevel  | number | 变更前等级                                           |
| afterLevel   | number | 变更后等级                                           |
| beforeCount  | number | 变更前次数                                           |
| afterCount   | number | 变更后次数                                           |
| changeCount  | number | 变更数量                                             |
| remark       | string | 备注                                                 |
| operatorId   | number | 操作人 ID                                            |

#### 1.5 MerchantEntity

表名：`yh_merchant_certifications`（merchant 模块）

| 字段         | 类型   | 说明                         |
| ------------ | ------ | ---------------------------- |
| userId       | number | 用户 ID，唯一索引            |
| companyName  | string | 公司名称                     |
| licenseNo    | string | 营业执照号                   |
| licenseImage | string | 营业执照图片                 |
| contactName  | string | 联系人                       |
| contactPhone | string | 联系电话                     |
| status       | number | 状态：0 待审核 1 通过 2 拒绝 |
| rejectReason | string | 拒绝原因                     |
| expireTime   | Date   | 到期时间                     |

### 2. 商品模块（goods 模块）

#### 2.1 GoodsEntity

表名：`yh_goods`

| 字段              | 类型    | 说明                                          |
| ----------------- | ------- | --------------------------------------------- |
| userId            | number  | 发布者 ID，索引                               |
| title             | string  | 标题                                          |
| description       | string  | 描述，text                                    |
| price             | number  | 价格（分），bigint                            |
| categoryId        | number  | 三级分类 ID，索引                             |
| brandId           | number  | 品牌 ID                                       |
| condition         | number  | 成色：1 全新 2 几乎全新 3 轻微使用 4 正常使用 |
| isNegotiable      | boolean | 是否可议价                                    |
| isIncludeShipping | boolean | 是否包邮                                      |
| contacts          | object  | 联系方式，json                                |
| province          | string  | 省                                            |
| city              | string  | 市                                            |
| district          | string  | 区                                            |
| address           | string  | 详细地址                                      |
| status            | number  | 状态：0 待审核 1 在售 2 已售 3 下架，索引     |
| isUrgent          | boolean | 是否急售                                      |
| urgentExpireTime  | Date    | 急售到期时间                                  |
| isTop             | boolean | 是否置顶                                      |
| topExpireTime     | Date    | 置顶到期时间                                  |
| refreshTime       | Date    | 擦亮时间，索引                                |
| viewCount         | number  | 浏览量                                        |
| favoriteCount     | number  | 收藏量                                        |
| unlockCount       | number  | 解锁量                                        |

#### 2.2 GoodsImageEntity

表名：`yh_goods_images`

| 字段     | 类型   | 说明          |
| -------- | ------ | ------------- |
| goodsId  | number | 商品 ID，索引 |
| imageUrl | string | 图片 URL      |
| sort     | number | 排序          |

#### 2.3 GoodsParamEntity

表名：`yh_goods_params`

| 字段       | 类型   | 说明          |
| ---------- | ------ | ------------- |
| goodsId    | number | 商品 ID，索引 |
| paramId    | number | 参数配置 ID   |
| paramName  | string | 参数名        |
| paramValue | string | 参数值        |

#### 2.4 GoodsAuditEntity

表名：`yh_goods_audit_logs`

| 字段      | 类型   | 说明                    |
| --------- | ------ | ----------------------- |
| goodsId   | number | 商品 ID，索引           |
| auditorId | number | 审核人 ID               |
| status    | number | 审核结果：1 通过 2 拒绝 |
| reason    | string | 拒绝原因                |

### 3. 分类模块（category 模块）

#### 3.1 CategoryEntity

表名：`yh_categories`

| 字段     | 类型   | 说明                    |
| -------- | ------ | ----------------------- |
| parentId | number | 父级 ID，0 为顶级，索引 |
| name     | string | 分类名称                |
| icon     | string | 图标 URL                |
| level    | number | 层级：1/2/3             |
| sort     | number | 排序                    |
| status   | number | 状态：0 禁用 1 启用     |

#### 3.2 BrandEntity

表名：`yh_brands`

| 字段       | 类型   | 说明                      |
| ---------- | ------ | ------------------------- |
| categoryId | number | 关联分类 ID（三级），索引 |
| name       | string | 品牌名称                  |
| sort       | number | 排序                      |
| status     | number | 状态：0 禁用 1 启用       |

#### 3.3 CategoryParamEntity

表名：`yh_category_params`

| 字段         | 类型     | 说明                              |
| ------------ | -------- | --------------------------------- |
| categoryId   | number   | 关联分类 ID（三级），索引         |
| name         | string   | 参数名称                          |
| type         | number   | 类型：1 文本 2 数字 3 单选 4 多选 |
| options      | string[] | 选项值，json                      |
| isFilterable | boolean  | 是否可筛选                        |
| sort         | number   | 排序                              |

### 4. 交互模块（interact 模块）

#### 4.1 UnlockEntity

表名：`yh_unlock_records`

| 字段       | 类型   | 说明                            |
| ---------- | ------ | ------------------------------- |
| userId     | number | 解锁用户 ID，索引               |
| goodsId    | number | 商品 ID，索引                   |
| sellerId   | number | 卖家 ID                         |
| unlockType | number | 解锁方式：1 单次付费 2 会员次数 |
| expireTime | Date   | 到期时间，索引                  |

#### 4.2 FavoriteEntity

表名：`yh_favorites`

| 字段    | 类型   | 说明          |
| ------- | ------ | ------------- |
| userId  | number | 用户 ID，索引 |
| goodsId | number | 商品 ID，索引 |

#### 4.3 ViewHistoryEntity

表名：`yh_view_history`

| 字段    | 类型   | 说明          |
| ------- | ------ | ------------- |
| userId  | number | 用户 ID，索引 |
| goodsId | number | 商品 ID，索引 |

#### 4.4 FollowEntity

表名：`yh_follows`

| 字段         | 类型   | 说明              |
| ------------ | ------ | ----------------- |
| userId       | number | 关注者 ID，索引   |
| followUserId | number | 被关注者 ID，索引 |

### 5. 消息模块（message 模块）

#### 5.1 SystemMessageEntity

表名：`yh_system_messages`

| 字段    | 类型    | 说明                                   |
| ------- | ------- | -------------------------------------- |
| userId  | number  | 接收用户 ID，索引                      |
| title   | string  | 标题                                   |
| content | string  | 内容，text                             |
| type    | number  | 类型：1 审核通知 2 会员提醒 3 系统公告 |
| isRead  | boolean | 是否已读                               |

#### 5.2 PrivateMessageEntity

表名：`yh_private_messages`

| 字段       | 类型    | 说明              |
| ---------- | ------- | ----------------- |
| senderId   | number  | 发送者 ID，索引   |
| receiverId | number  | 接收者 ID，索引   |
| goodsId    | number  | 关联商品 ID，索引 |
| content    | string  | 内容，text        |
| isRead     | boolean | 是否已读          |

### 6. 财务模块（finance 模块）

#### 6.1 RechargeEntity

表名：`yh_recharge_records`

| 字段    | 类型   | 说明                             |
| ------- | ------ | -------------------------------- |
| userId  | number | 用户 ID，索引                    |
| orderNo | string | 订单号，唯一索引                 |
| amount  | number | 金额（分），bigint               |
| payType | number | 支付方式：1 微信 2 支付宝        |
| status  | number | 状态：0 待支付 1 已支付 2 已取消 |
| payTime | Date   | 支付时间                         |

#### 6.2 ConsumeEntity

表名：`yh_consume_records`

| 字段      | 类型   | 说明                                         |
| --------- | ------ | -------------------------------------------- |
| userId    | number | 用户 ID，索引                                |
| type      | number | 类型：1 解锁 2 急售 3 置顶 4 擦亮 5 会员购买 |
| amount    | number | 金额（分），bigint                           |
| relatedId | number | 关联 ID                                      |
| remark    | string | 备注                                         |

### 7. 举报模块（report 模块）

#### 7.1 ReportEntity

表名：`yh_reports`

| 字段         | 类型     | 说明                             |
| ------------ | -------- | -------------------------------- |
| reporterId   | number   | 举报人 ID，索引                  |
| targetType   | number   | 举报类型：1 商品 2 用户          |
| targetId     | number   | 被举报 ID，索引                  |
| reason       | string   | 举报原因                         |
| images       | string[] | 举报图片，json                   |
| status       | number   | 状态：0 待处理 1 已核实 2 已忽略 |
| handlerId    | number   | 处理人 ID                        |
| handleResult | string   | 处理结果                         |
| handleTime   | Date     | 处理时间                         |

#### 7.2 AppealEntity

表名：`yh_appeals`

| 字段         | 类型     | 说明                            |
| ------------ | -------- | ------------------------------- |
| userId       | number   | 申诉人 ID，索引                 |
| type         | number   | 申诉类型：1 账号封禁 2 商品下架 |
| relatedId    | number   | 关联 ID                         |
| reason       | string   | 申诉原因                        |
| images       | string[] | 申诉图片，json                  |
| status       | number   | 状态：0 待处理 1 解封 2 维持    |
| handlerId    | number   | 处理人 ID                       |
| handleResult | string   | 处理结果                        |
| handleTime   | Date     | 处理时间                        |

### 8. 运营模块（operation 模块）

#### 8.1 BannerEntity

表名：`yh_banners`

| 字段      | 类型   | 说明                                |
| --------- | ------ | ----------------------------------- |
| title     | string | 标题                                |
| imageUrl  | string | 图片 URL                            |
| linkType  | number | 跳转类型：0 无 1 商品 2 分类 3 外链 |
| linkUrl   | string | 跳转地址                            |
| sort      | number | 排序                                |
| status    | number | 状态：0 禁用 1 启用                 |
| startTime | Date   | 开始时间                            |
| endTime   | Date   | 结束时间                            |

#### 8.2 ActivityEntity

表名：`yh_activities`

| 字段      | 类型   | 说明                                   |
| --------- | ------ | -------------------------------------- |
| type      | number | 类型：1 新人福利 2 邀请奖励 3 限时活动 |
| name      | string | 活动名称                               |
| config    | object | 活动配置，json                         |
| status    | number | 状态：0 禁用 1 启用                    |
| startTime | Date   | 开始时间                               |
| endTime   | Date   | 结束时间                               |

#### 8.3 InvitationEntity

表名：`yh_invitation_records`

| 字段        | 类型    | 说明                            |
| ----------- | ------- | ------------------------------- |
| inviterId   | number  | 邀请人 ID，索引                 |
| inviteeId   | number  | 被邀请人 ID，索引               |
| rewardType  | number  | 奖励类型：1 解锁次数 2 会员天数 |
| rewardValue | number  | 奖励数量                        |
| isRewarded  | boolean | 是否已发放                      |
| rewardTime  | Date    | 发放时间                        |

#### 8.4 ConfigEntity

表名：`yh_system_configs`

| 字段        | 类型   | 说明             |
| ----------- | ------ | ---------------- |
| key         | string | 配置键，唯一索引 |
| value       | string | 配置值，text     |
| description | string | 描述             |

#### 8.5 SensitiveWordEntity

表名：`yh_sensitive_words`

| 字段 | 类型   | 说明                |
| ---- | ------ | ------------------- |
| word | string | 敏感词，索引        |
| type | number | 类型：1 禁止 2 替换 |

### 9. 内容模块（content 模块）

#### 9.1 HelpArticleEntity

表名：`yh_help_articles`

| 字段    | 类型   | 说明                |
| ------- | ------ | ------------------- |
| title   | string | 标题                |
| content | string | 内容，text          |
| sort    | number | 排序                |
| status  | number | 状态：0 禁用 1 启用 |

#### 9.2 FeedbackEntity

表名：`yh_feedbacks`

| 字段       | 类型     | 说明                    |
| ---------- | -------- | ----------------------- |
| userId     | number   | 用户 ID，索引           |
| content    | string   | 反馈内容，text          |
| images     | string[] | 图片，json              |
| contact    | string   | 联系方式                |
| status     | number   | 状态：0 待处理 1 已处理 |
| reply      | string   | 回复内容，text          |
| handlerId  | number   | 处理人 ID               |
| handleTime | Date     | 处理时间                |

## 正确性属性

_属性是系统在所有有效执行中应保持为真的特征或行为——本质上是关于系统应该做什么的形式化陈述。属性作为人类可读规范和机器可验证正确性保证之间的桥梁。_

由于本功能主要是数据库实体的创建，大多数验收标准都是关于数据存储结构的验证，属于示例测试范畴。以下是可以用属性测试验证的规则：

### Property 1: 商品图片排序一致性

*对于任意*商品的图片列表，按 sort 字段排序后，图片的顺序应该是稳定且一致的。

Validates: Requirements 2.2

### Property 2: 分类层级结构完整性

*对于任意*分类记录，如果 level > 1，则必须存在有效的 parentId 指向上一级分类；如果 level = 1，则 parentId 应为 0。

Validates: Requirements 3.1

## 错误处理

### 数据库约束错误

- 唯一索引冲突：如 phone、orderNo、key 等字段重复时，返回明确的错误信息
- 外键关联错误：虽然不使用数据库外键，但在业务层需要验证关联 ID 的有效性
- 字段长度超限：varchar 字段超过定义长度时的处理

### 业务逻辑错误

- 会员过期：查询会员状态时需要检查 expireTime
- 商品状态：操作商品时需要验证当前状态是否允许该操作
- 解锁过期：查询解锁记录时需要检查 expireTime

## 测试策略

### 单元测试

使用 Jest 框架进行单元测试，主要覆盖：

1. **实体字段验证**：验证每个实体类的字段定义是否正确
2. **数据类型验证**：验证字段类型映射是否正确
3. **索引验证**：验证索引是否正确创建

### 属性测试

使用 fast-check 库进行属性测试：

1. **图片排序属性**：生成随机图片列表，验证排序后的顺序一致性
2. **分类层级属性**：生成随机分类树，验证层级关系的完整性

### 测试配置

- 属性测试最少运行 100 次迭代
- 每个属性测试需要标注对应的正确性属性编号
- 测试标签格式：`**Feature: mall-database, Property {number}: {property_text}**`
