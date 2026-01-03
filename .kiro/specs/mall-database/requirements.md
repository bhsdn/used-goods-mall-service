# 需求文档

## 简介

本文档定义了二手商城后端系统的数据库实体创建需求。系统基于 cool-admin-midway 框架（v8.x），使用 TypeORM 进行数据库操作，数据库为 PostgreSQL。需要创建多个业务模块的实体类，包括用户、商品、分类、交互、消息、财务、举报、运营和内容管理等模块。所有表名使用 `yh_` 前缀。

## 术语表

- **BaseEntity**: 框架提供的实体基类，包含 id、createTime、updateTime、tenantId 字段
- **Entity**: TypeORM 实体装饰器，用于定义数据库表
- **Column**: TypeORM 列装饰器，用于定义表字段
- **Index**: TypeORM 索引装饰器，用于创建数据库索引
- **YH_Module**: 二手商城模块，表名前缀为 `yh_`

## 需求

### 需求 1

**用户故事:** 作为开发者，我希望创建用户相关的实体表，以便支持用户管理、会员管理和商家认证功能。

#### 验收标准

1. WHEN 系统启动时 THEN YH_Module SHALL 创建 yh_users 表包含手机号、昵称、头像、省市区、实名认证、封禁状态等字段
2. WHEN 管理员配置会员类型时 THEN YH_Module SHALL 在 yh_member_types 表中存储会员名称、价格、有效天数和查看次数
3. WHEN 用户开通会员时 THEN YH_Module SHALL 在 yh_user_memberships 表中记录会员类型ID、到期时间和剩余次数
4. WHEN 会员状态变更时 THEN YH_Module SHALL 在 yh_membership_logs 表中记录会员类型ID、变更前后的等级和次数
5. WHEN 用户申请商家认证时 THEN YH_Module SHALL 在 yh_merchant_certifications 表中存储公司信息、营业执照和审核状态

### 需求 2

**用户故事:** 作为开发者，我希望创建商品相关的实体表，以便支持二手商品的发布、管理和审核功能。

#### 验收标准

1. WHEN 用户发布商品时 THEN YH_Module SHALL 在 yh_goods 表中存储标题、价格、成色、联系方式等完整商品信息
2. WHEN 商品包含多张图片时 THEN YH_Module SHALL 在 yh_goods_images 表中按排序存储图片URL
3. WHEN 商品有规格参数时 THEN YH_Module SHALL 在 yh_goods_params 表中存储参数名和参数值
4. WHEN 管理员审核商品时 THEN YH_Module SHALL 在 yh_goods_audit_logs 表中记录审核人、审核结果和原因

### 需求 3

**用户故事:** 作为开发者，我希望创建分类和品牌相关的实体表，以便支持三级分类体系和品牌管理功能。

#### 验收标准

1. WHEN 管理员配置分类时 THEN YH_Module SHALL 在 yh_categories 表中支持三级分类结构（parent_id 关联）
2. WHEN 管理员配置品牌时 THEN YH_Module SHALL 在 yh_brands 表中关联三级分类并支持排序
3. WHEN 分类需要自定义参数时 THEN YH_Module SHALL 在 yh_category_params 表中配置参数类型和选项值

### 需求 4

**用户故事:** 作为开发者，我希望创建用户交互相关的实体表，以便支持解锁、收藏、浏览历史和关注功能。

#### 验收标准

1. WHEN 用户解锁商品联系方式时 THEN YH_Module SHALL 在 yh_unlock_records 表中记录解锁方式和到期时间
2. WHEN 用户收藏商品时 THEN YH_Module SHALL 在 yh_favorites 表中建立用户和商品的关联
3. WHEN 用户浏览商品时 THEN YH_Module SHALL 在 yh_view_history 表中记录浏览时间
4. WHEN 用户关注其他用户时 THEN YH_Module SHALL 在 yh_follows 表中建立关注关系

### 需求 5

**用户故事:** 作为开发者，我希望创建消息相关的实体表，以便支持系统消息和私信功能。

#### 验收标准

1. WHEN 系统发送通知时 THEN YH_Module SHALL 在 yh_system_messages 表中存储消息类型、标题、内容和已读状态
2. WHEN 用户发送私信时 THEN YH_Module SHALL 在 yh_private_messages 表中记录发送者、接收者、关联商品和内容

### 需求 6

**用户故事:** 作为开发者，我希望创建财务相关的实体表，以便支持充值和消费记录功能。

#### 验收标准

1. WHEN 用户充值时 THEN YH_Module SHALL 在 yh_recharge_records 表中记录订单号、金额、支付方式和状态
2. WHEN 用户消费时 THEN YH_Module SHALL 在 yh_consume_records 表中记录消费类型、金额和关联ID

### 需求 7

**用户故事:** 作为开发者，我希望创建举报和申诉相关的实体表，以便支持用户举报和申诉处理功能。

#### 验收标准

1. WHEN 用户举报商品或用户时 THEN YH_Module SHALL 在 yh_reports 表中记录举报类型、原因、图片和处理状态
2. WHEN 用户申诉封禁或下架时 THEN YH_Module SHALL 在 yh_appeals 表中记录申诉类型、原因和处理结果

### 需求 8

**用户故事:** 作为开发者，我希望创建运营相关的实体表，以便支持轮播图、活动、邀请、系统配置和敏感词功能。

#### 验收标准

1. WHEN 管理员配置轮播图时 THEN YH_Module SHALL 在 yh_banners 表中存储图片、跳转类型和有效期
2. WHEN 管理员创建活动时 THEN YH_Module SHALL 在 yh_activities 表中存储活动类型、配置和有效期
3. WHEN 用户邀请新用户时 THEN YH_Module SHALL 在 yh_invitation_records 表中记录邀请关系和奖励信息
4. WHEN 系统需要配置项时 THEN YH_Module SHALL 在 yh_system_configs 表中以键值对形式存储
5. WHEN 系统需要过滤敏感词时 THEN YH_Module SHALL 在 yh_sensitive_words 表中存储敏感词和处理类型

### 需求 9

**用户故事:** 作为开发者，我希望创建内容管理相关的实体表，以便支持帮助中心和意见反馈功能。

#### 验收标准

1. WHEN 管理员发布帮助文章时 THEN YH_Module SHALL 在 yh_help_articles 表中存储标题、内容和排序
2. WHEN 用户提交反馈时 THEN YH_Module SHALL 在 yh_feedbacks 表中记录内容、图片、联系方式和处理状态
