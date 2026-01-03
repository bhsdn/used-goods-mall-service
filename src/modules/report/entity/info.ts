import {
  BaseEntity,
  transformerJson,
  transformerTime,
} from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 举报记录
 */
@Entity('yh_reports')
export class ReportEntity extends BaseEntity {
  @Index()
  @Column({ comment: '举报人ID' })
  reporterId: number;

  @Column({
    comment: '举报类型',
    type: 'smallint',
    dict: ['', '商品', '用户'],
  })
  targetType: number;

  @Index()
  @Column({ comment: '被举报ID' })
  targetId: number;

  @Column({ comment: '举报原因', length: 500 })
  reason: string;

  @Column({
    comment: '举报图片',
    type: 'json',
    nullable: true,
    transformer: transformerJson,
  })
  images: string[];

  @Column({
    comment: '状态',
    type: 'smallint',
    default: 0,
    dict: ['待处理', '已核实', '已忽略'],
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
