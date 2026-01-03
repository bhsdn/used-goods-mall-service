import { BaseEntity } from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 消费记录
 */
@Entity('yh_consume_records')
export class ConsumeEntity extends BaseEntity {
  @Index()
  @Column({ comment: '用户ID' })
  userId: number;

  @Column({
    comment: '类型',
    type: 'smallint',
    dict: ['', '解锁', '急售', '置顶', '擦亮', '会员购买'],
  })
  type: number;

  @Column({ comment: '金额（分）', type: 'bigint' })
  amount: number;

  @Column({ comment: '关联ID', nullable: true })
  relatedId: number;

  @Column({ comment: '备注', length: 500, nullable: true })
  remark: string;
}
