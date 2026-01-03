import { BaseEntity } from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 关注
 */
@Entity('yh_follows')
export class FollowEntity extends BaseEntity {
  @Index()
  @Column({ comment: '关注者ID' })
  userId: number;

  @Index()
  @Column({ comment: '被关注者ID' })
  followUserId: number;
}
