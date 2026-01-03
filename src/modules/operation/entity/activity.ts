import {
  BaseEntity,
  transformerJson,
  transformerTime,
} from '../../base/entity/base';
import { Column, Entity } from 'typeorm';

/**
 * 活动
 */
@Entity('yh_activities')
export class ActivityEntity extends BaseEntity {
  @Column({
    comment: '类型',
    type: 'smallint',
    dict: ['', '新人福利', '邀请奖励', '限时活动'],
  })
  type: number;

  @Column({ comment: '活动名称', length: 100 })
  name: string;

  @Column({
    comment: '活动配置',
    type: 'json',
    nullable: true,
    transformer: transformerJson,
  })
  config: object;

  @Column({
    comment: '状态',
    type: 'smallint',
    default: 1,
    dict: ['禁用', '启用'],
  })
  status: number;

  @Column({
    comment: '开始时间',
    type: 'varchar',
    nullable: true,
    transformer: transformerTime,
  })
  startTime: Date;

  @Column({
    comment: '结束时间',
    type: 'varchar',
    nullable: true,
    transformer: transformerTime,
  })
  endTime: Date;
}
