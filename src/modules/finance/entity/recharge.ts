import { BaseEntity } from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 充值记录
 */
@Entity('yh_recharge_records')
export class RechargeEntity extends BaseEntity {
  @Index()
  @Column({ comment: '用户ID' })
  userId: number;

  @Index({ unique: true })
  @Column({ comment: '订单号', length: 64 })
  orderNo: string;

  @Column({ comment: '金额（分）', type: 'bigint' })
  amount: number;

  @Column({
    comment: '支付方式',
    type: 'smallint',
    dict: ['', '微信', '支付宝'],
  })
  payType: number;

  @Column({
    comment: '状态',
    type: 'smallint',
    default: 0,
    dict: ['待支付', '已支付', '已取消'],
  })
  status: number;

  @Column({ comment: '支付时间', nullable: true })
  payTime: Date;
}
