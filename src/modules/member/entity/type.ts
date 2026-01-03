import { BaseEntity } from '../../base/entity/base';
import { Column, Entity } from 'typeorm';

/**
 * 会员类型
 */
@Entity('yh_member_types')
export class MemberTypeEntity extends BaseEntity {
  @Column({ comment: '名称（月卡/季卡/年卡）', length: 50 })
  name: string;

  @Column({ comment: '价格（分）', type: 'bigint', default: 0 })
  price: number;

  @Column({ comment: '有效天数', default: 0 })
  durationDays: number;

  @Column({ comment: '查看次数', default: 0 })
  viewCount: number;

  @Column({ comment: '描述', length: 500, nullable: true })
  description: string;

  @Column({ comment: '排序', default: 0 })
  sort: number;

  @Column({ comment: '状态', dict: ['禁用', '启用'], default: 1 })
  status: number;
}
