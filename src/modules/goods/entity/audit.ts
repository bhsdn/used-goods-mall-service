import { BaseEntity } from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 商品审核记录
 */
@Entity('yh_goods_audit_logs')
export class GoodsAuditEntity extends BaseEntity {
  @Index()
  @Column({ comment: '商品ID' })
  goodsId: number;

  @Column({ comment: '审核人ID', nullable: true })
  auditorId: number;

  @Column({ comment: '审核结果', dict: ['', '通过', '拒绝'], default: 0 })
  status: number;

  @Column({ comment: '拒绝原因', length: 500, nullable: true })
  reason: string;
}
