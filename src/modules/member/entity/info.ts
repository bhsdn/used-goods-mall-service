import { BaseEntity, transformerTime } from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 用户会员
 */
@Entity('yh_user_memberships')
export class UserMembershipEntity extends BaseEntity {
  @Index({ unique: true })
  @Column({ comment: '用户ID' })
  userId: number;

  @Index()
  @Column({ comment: '会员类型ID' })
  memberTypeId: number;

  @Column({
    comment: '到期时间',
    type: 'varchar',
    transformer: transformerTime,
    nullable: true,
  })
  expireTime: Date;

  @Column({ comment: '剩余查看次数', default: 0 })
  remainCount: number;

  @Column({ comment: '总次数', default: 0 })
  totalCount: number;
}
