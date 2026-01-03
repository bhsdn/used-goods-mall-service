import { BaseEntity, transformerTime } from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 邀请记录
 */
@Entity('yh_invitation_records')
export class InvitationEntity extends BaseEntity {
  @Index()
  @Column({ comment: '邀请人ID' })
  inviterId: number;

  @Index()
  @Column({ comment: '被邀请人ID' })
  inviteeId: number;

  @Column({
    comment: '奖励类型',
    type: 'smallint',
    dict: ['', '解锁次数', '会员天数'],
  })
  rewardType: number;

  @Column({ comment: '奖励数量', default: 0 })
  rewardValue: number;

  @Column({ comment: '是否已发放', default: false })
  isRewarded: boolean;

  @Column({
    comment: '发放时间',
    type: 'varchar',
    nullable: true,
    transformer: transformerTime,
  })
  rewardTime: Date;
}
