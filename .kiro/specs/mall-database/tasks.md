# 实现计划

> **记忆要求**: 每个模块完成后需存储记忆，项目名: `used-goods-mall`，必须包含标签: `服务端`, `api开发`, `server`, `service`

- [x] 1. 扩展现有 user 模块
  - [x] 1.1 扩展用户信息实体 UserInfoEntity

    - 修改 `src/modules/user/entity/info.ts`
    - 添加省市区、实名认证、封禁状态等扩展字段
    - _Requirements: 1.1_
  - [x] 1.2 存储记忆 - user 模块扩展完成

    - 项目: used-goods-mall
    - 标签: kiro-session, used-goods-mall, 服务端, api开发, server, service, user, entity

- [x] 2. 创建 member 会员模块





  - [x] 2.1 创建模块配置


    - 创建 `src/modules/member/config.ts`
    - _Requirements: 1.2_
  - [x] 2.2 创建会员类型实体 MemberTypeEntity


    - 创建 `src/modules/member/entity/type.ts`
    - 包含名称、价格、有效天数、查看次数、排序、状态等字段
    - _Requirements: 1.2_
  - [x] 2.3 创建用户会员实体 UserMembershipEntity


    - 创建 `src/modules/member/entity/info.ts`
    - 包含用户ID、会员类型ID、到期时间、剩余次数、总次数等字段
    - 添加 userId 唯一索引和 memberTypeId 索引
    - _Requirements: 1.3_
  - [x] 2.4 创建会员变更记录实体 MembershipLogEntity


    - 创建 `src/modules/member/entity/log.ts`
    - 包含用户ID、类型、会员类型ID、变更前后等级和次数等字段
    - 添加 userId 索引
    - _Requirements: 1.4_
  - [x] 2.5 存储记忆 - member 模块创建完成


    - 项目: used-goods-mall
    - 标签: kiro-session, used-goods-mall, 服务端, api开发, server, service, member, entity


- [x] 3. 创建 merchant 商家认证模块




  - [x] 3.1 创建模块配置


    - 创建 `src/modules/merchant/config.ts`
    - _Requirements: 1.5_
  - [x] 3.2 创建商家认证实体 MerchantEntity


    - 创建 `src/modules/merchant/entity/info.ts`
    - 包含用户ID、公司名称、营业执照、联系人、审核状态等字段
    - 添加 userId 唯一索引
    - _Requirements: 1.5_
  - [x] 3.3 存储记忆 - merchant 模块创建完成


    - 项目: used-goods-mall
    - 标签: kiro-session, used-goods-mall, 服务端, api开发, server, service, merchant, entity

- [x] 4. 创建 goods 商品模块





  - [x] 4.1 创建模块配置


    - 创建 `src/modules/goods/config.ts`
    - _Requirements: 2.1_
  - [x] 4.2 创建商品信息实体 GoodsEntity


    - 创建 `src/modules/goods/entity/info.ts`
    - 包含标题、价格、成色、联系方式、省市区、状态、急售、置顶等字段
    - 添加 userId、categoryId、status、refreshTime 索引
    - _Requirements: 2.1_
  - [x] 4.3 创建商品图片实体 GoodsImageEntity


    - 创建 `src/modules/goods/entity/image.ts`
    - 包含商品ID、图片URL、排序等字段
    - 添加 goodsId 索引
    - _Requirements: 2.2_
  - [x] 4.4 创建商品参数实体 GoodsParamEntity


    - 创建 `src/modules/goods/entity/param.ts`
    - 包含商品ID、参数ID、参数名、参数值等字段
    - 添加 goodsId 索引
    - _Requirements: 2.3_
  - [x] 4.5 创建商品审核记录实体 GoodsAuditEntity


    - 创建 `src/modules/goods/entity/audit.ts`
    - 包含商品ID、审核人ID、审核结果、原因等字段
    - 添加 goodsId 索引
    - _Requirements: 2.4_
  - [x] 4.6 存储记忆 - goods 模块创建完成


    - 项目: used-goods-mall
    - 标签: kiro-session, used-goods-mall, 服务端, api开发, server, service, goods, entity

- [x] 5. 创建 category 分类模块




  - [x] 5.1 创建模块配置


    - 创建 `src/modules/category/config.ts`
    - _Requirements: 3.1_
  - [x] 5.2 创建分类信息实体 CategoryEntity


    - 创建 `src/modules/category/entity/info.ts`
    - 包含父级ID、名称、图标、层级、排序、状态等字段
    - 添加 parentId 索引
    - _Requirements: 3.1_
  - [x] 5.3 创建品牌实体 BrandEntity


    - 创建 `src/modules/category/entity/brand.ts`
    - 包含分类ID、名称、排序、状态等字段
    - 添加 categoryId 索引
    - _Requirements: 3.2_
  - [x] 5.4 创建分类参数实体 CategoryParamEntity


    - 创建 `src/modules/category/entity/param.ts`
    - 包含分类ID、名称、类型、选项值、是否可筛选、排序等字段
    - 添加 categoryId 索引
    - _Requirements: 3.3_
  - [x] 5.5 存储记忆 - category 模块创建完成


    - 项目: used-goods-mall
    - 标签: kiro-session, used-goods-mall, 服务端, api开发, server, service, category, entity


- [x] 6. 创建 interact 交互模块



  - [x] 6.1 创建模块配置


    - 创建 `src/modules/interact/config.ts`
    - _Requirements: 4.1_
  - [x] 6.2 创建解锁记录实体 UnlockEntity


    - 创建 `src/modules/interact/entity/unlock.ts`
    - 包含用户ID、商品ID、卖家ID、解锁方式、到期时间等字段
    - 添加 userId、goodsId、expireTime 索引
    - _Requirements: 4.1_
  - [x] 6.3 创建收藏实体 FavoriteEntity


    - 创建 `src/modules/interact/entity/favorite.ts`
    - 包含用户ID、商品ID等字段
    - 添加 userId、goodsId 索引
    - _Requirements: 4.2_
  - [x] 6.4 创建浏览历史实体 ViewHistoryEntity


    - 创建 `src/modules/interact/entity/history.ts`
    - 包含用户ID、商品ID等字段
    - 添加 userId、goodsId 索引
    - _Requirements: 4.3_
  - [x] 6.5 创建关注实体 FollowEntity


    - 创建 `src/modules/interact/entity/follow.ts`
    - 包含用户ID、被关注用户ID等字段
    - 添加 userId、followUserId 索引
    - _Requirements: 4.4_
  - [x] 6.6 存储记忆 - interact 模块创建完成


    - 项目: used-goods-mall
    - 标签: kiro-session, used-goods-mall, 服务端, api开发, server, service, interact, entity


- [x] 7. 创建 message 消息模块



  - [x] 7.1 创建模块配置


    - 创建 `src/modules/message/config.ts`
    - _Requirements: 5.1_
  - [x] 7.2 创建系统消息实体 SystemMessageEntity


    - 创建 `src/modules/message/entity/system.ts`
    - 包含用户ID、标题、内容、类型、是否已读等字段
    - 添加 userId 索引
    - _Requirements: 5.1_
  - [x] 7.3 创建私信实体 PrivateMessageEntity


    - 创建 `src/modules/message/entity/private.ts`
    - 包含发送者ID、接收者ID、商品ID、内容、是否已读等字段
    - 添加 senderId、receiverId、goodsId 索引
    - _Requirements: 5.2_
  - [x] 7.4 存储记忆 - message 模块创建完成


    - 项目: used-goods-mall
    - 标签: kiro-session, used-goods-mall, 服务端, api开发, server, service, message, entity

- [x] 8. 创建 finance 财务模块





  - [x] 8.1 创建模块配置


    - 创建 `src/modules/finance/config.ts`
    - _Requirements: 6.1_
  - [x] 8.2 创建充值记录实体 RechargeEntity


    - 创建 `src/modules/finance/entity/recharge.ts`
    - 包含用户ID、订单号、金额、支付方式、状态、支付时间等字段
    - 添加 userId 索引和 orderNo 唯一索引
    - _Requirements: 6.1_
  - [x] 8.3 创建消费记录实体 ConsumeEntity


    - 创建 `src/modules/finance/entity/consume.ts`
    - 包含用户ID、类型、金额、关联ID、备注等字段
    - 添加 userId 索引
    - _Requirements: 6.2_
  - [x] 8.4 存储记忆 - finance 模块创建完成


    - 项目: used-goods-mall
    - 标签: kiro-session, used-goods-mall, 服务端, api开发, server, service, finance, entity

- [x] 9. 创建 report 举报模块




  - [x] 9.1 创建模块配置


    - 创建 `src/modules/report/config.ts`
    - _Requirements: 7.1_
  - [x] 9.2 创建举报实体 ReportEntity


    - 创建 `src/modules/report/entity/info.ts`
    - 包含举报人ID、举报类型、被举报ID、原因、图片、状态、处理信息等字段
    - 添加 reporterId、targetId 索引
    - _Requirements: 7.1_
  - [x] 9.3 创建申诉实体 AppealEntity


    - 创建 `src/modules/report/entity/appeal.ts`
    - 包含用户ID、申诉类型、关联ID、原因、图片、状态、处理信息等字段
    - 添加 userId 索引
    - _Requirements: 7.2_
  - [x] 9.4 存储记忆 - report 模块创建完成


    - 项目: used-goods-mall
    - 标签: kiro-session, used-goods-mall, 服务端, api开发, server, service, report, entity
- [x] 10. 创建 operation 运营模块




- [ ] 10. 创建 operation 运营模块

  - [x] 10.1 创建模块配置


    - 创建 `src/modules/operation/config.ts`
    - _Requirements: 8.1_
  - [x] 10.2 创建轮播图实体 BannerEntity


    - 创建 `src/modules/operation/entity/banner.ts`
    - 包含标题、图片URL、跳转类型、跳转地址、排序、状态、有效期等字段
    - _Requirements: 8.1_
  - [x] 10.3 创建活动实体 ActivityEntity


    - 创建 `src/modules/operation/entity/activity.ts`
    - 包含类型、名称、配置、状态、有效期等字段
    - _Requirements: 8.2_
  - [x] 10.4 创建邀请记录实体 InvitationEntity


    - 创建 `src/modules/operation/entity/invitation.ts`
    - 包含邀请人ID、被邀请人ID、奖励类型、奖励数量、是否已发放等字段
    - 添加 inviterId、inviteeId 索引
    - _Requirements: 8.3_
  - [x] 10.5 创建系统配置实体 ConfigEntity


    - 创建 `src/modules/operation/entity/config.ts`
    - 包含配置键、配置值、描述等字段
    - 添加 key 唯一索引
    - _Requirements: 8.4_
  - [x] 10.6 创建敏感词实体 SensitiveWordEntity


    - 创建 `src/modules/operation/entity/sensitive.ts`
    - 包含敏感词、类型等字段
    - 添加 word 索引
    - _Requirements: 8.5_
  - [x] 10.7 存储记忆 - operation 模块创建完成


    - 项目: used-goods-mall
    - 标签: kiro-session, used-goods-mall, 服务端, api开发, server, service, operation, entity

- [x] 11. 创建 content 内容模块





  - [x] 11.1 创建模块配置


    - 创建 `src/modules/content/config.ts`
    - _Requirements: 9.1_
  - [x] 11.2 创建帮助文章实体 HelpArticleEntity


    - 创建 `src/modules/content/entity/help.ts`
    - 包含标题、内容、排序、状态等字段
    - _Requirements: 9.1_
  - [x] 11.3 创建意见反馈实体 FeedbackEntity


    - 创建 `src/modules/content/entity/feedback.ts`
    - 包含用户ID、内容、图片、联系方式、状态、回复、处理信息等字段
    - 添加 userId 索引
    - _Requirements: 9.2_
  - [x] 11.4 存储记忆 - content 模块创建完成


    - 项目: used-goods-mall
    - 标签: kiro-session, used-goods-mall, 服务端, api开发, server, service, content, entity

- [x] 12. 检查点 - 确保所有实体创建正确
  - [x] 12.1 验证所有实体文件
    - 确保所有实体文件已创建
    - 验证实体字段和索引配置正确
  - [x] 12.2 启动项目验证
    - 启动项目验证数据库表是否正确生成
  - [x] 12.3 存储最终记忆 - 所有数据库实体创建完成

    - 项目: used-goods-mall
    - 标签: kiro-session, used-goods-mall, 服务端, api开发, server, service, database, entity, complete
