import { BaseEntity, transformerTime } from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 解锁记录
 */
@Entity('yh_unlock_records')
export class UnlockEntity extends BaseEntity {
  @Index()
  @Column({ comment: '解锁用户ID' })
  userId: number;

  @Index()
  @Column({ comment: '商品ID' })
  goodsId: number;

  @Column({ comment: '卖家ID' })
  sellerId: number;

  @Column({
    comment: '解锁方式：1单次付费 2会员次数',
    type: 'smallint',
    default: 1,
  })
  unlockType: number;

  @Index()
  @Column({
    comment: '到期时间',
    type: 'varchar',
    transformer: transformerTime,
    nullable: true,
  })
  expireTime: Date;
}
