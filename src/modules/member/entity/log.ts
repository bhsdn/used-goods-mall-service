import { BaseEntity } from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 会员变更记录
 */
@Entity('yh_membership_logs')
export class MembershipLogEntity extends BaseEntity {
  @Index()
  @Column({ comment: '用户ID' })
  userId: number;

  @Column({
    comment: '类型',
    type: 'smallint',
    dict: ['', '开通', '续费', '赠送次数', '延长时效', '消耗次数'],
  })
  type: number;

  @Column({ comment: '会员类型ID', nullable: true })
  memberTypeId: number;

  @Column({ comment: '变更前等级', default: 0 })
  beforeLevel: number;

  @Column({ comment: '变更后等级', default: 0 })
  afterLevel: number;

  @Column({ comment: '变更前次数', default: 0 })
  beforeCount: number;

  @Column({ comment: '变更后次数', default: 0 })
  afterCount: number;

  @Column({ comment: '变更数量', default: 0 })
  changeCount: number;

  @Column({ comment: '备注', length: 500, nullable: true })
  remark: string;

  @Column({ comment: '操作人ID', nullable: true })
  operatorId: number;
}
