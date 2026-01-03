import { BaseEntity, transformerJson, transformerTime } from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 商品信息
 */
@Entity('yh_goods')
export class GoodsEntity extends BaseEntity {
  @Index()
  @Column({ comment: '发布者ID' })
  userId: number;

  @Column({ comment: '标题', length: 100 })
  title: string;

  @Column({ comment: '描述', type: 'text', nullable: true })
  description: string;

  @Column({ comment: '价格（分）', type: 'bigint', default: 0 })
  price: number;

  @Index()
  @Column({ comment: '三级分类ID', nullable: true })
  categoryId: number;

  @Column({ comment: '品牌ID', nullable: true })
  brandId: number;

  @Column({ comment: '成色', dict: ['', '全新', '几乎全新', '轻微使用', '正常使用'], default: 1 })
  condition: number;

  @Column({ comment: '是否可议价', default: false })
  isNegotiable: boolean;

  @Column({ comment: '是否包邮', default: false })
  isIncludeShipping: boolean;

  @Column({ comment: '联系方式', type: 'json', nullable: true, transformer: transformerJson })
  contacts: object;

  @Column({ comment: '省', length: 50, nullable: true })
  province: string;

  @Column({ comment: '市', length: 50, nullable: true })
  city: string;

  @Column({ comment: '区', length: 50, nullable: true })
  district: string;

  @Column({ comment: '详细地址', length: 200, nullable: true })
  address: string;

  @Index()
  @Column({ comment: '状态', dict: ['待审核', '在售', '已售', '下架'], default: 0 })
  status: number;

  @Column({ comment: '是否急售', default: false })
  isUrgent: boolean;

  @Column({ comment: '急售到期时间', type: 'varchar', nullable: true, transformer: transformerTime })
  urgentExpireTime: Date;

  @Column({ comment: '是否置顶', default: false })
  isTop: boolean;

  @Column({ comment: '置顶到期时间', type: 'varchar', nullable: true, transformer: transformerTime })
  topExpireTime: Date;

  @Index()
  @Column({ comment: '擦亮时间', type: 'varchar', nullable: true, transformer: transformerTime })
  refreshTime: Date;

  @Column({ comment: '浏览量', default: 0 })
  viewCount: number;

  @Column({ comment: '收藏量', default: 0 })
  favoriteCount: number;

  @Column({ comment: '解锁量', default: 0 })
  unlockCount: number;
}
