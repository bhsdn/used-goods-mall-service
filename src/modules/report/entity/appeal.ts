import {
  BaseEntity,
  transformerJson,
  transformerTime,
} from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 申诉记录
 */
@Entity('yh_appeals')
export class AppealEntity extends BaseEntity {
  @Index()
  @Column({ comment: '申诉人ID' })
  userId: number;

  @Column({
    comment: '申诉类型',
    type: 'smallint',
    dict: ['', '账号封禁', '商品下架'],
  })
  type: number;

  @Column({ comment: '关联ID' })
  relatedId: number;

  @Column({ comment: '申诉原因', length: 500 })
  reason: string;

  @Column({
    comment: '申诉图片',
    type: 'json',
    nullable: true,
    transformer: transformerJson,
  })
  images: string[];

  @Column({
    comment: '状态',
    type: 'smallint',
    default: 0,
    dict: ['待处理', '解封', '维持'],
  })
  status: number;

  @Column({ comment: '处理人ID', nullable: true })
  handlerId: number;

  @Column({ comment: '处理结果', length: 500, nullable: true })
  handleResult: string;

  @Column({
    comment: '处理时间',
    type: 'varchar',
    nullable: true,
    transformer: transformerTime,
  })
  handleTime: Date;
}
