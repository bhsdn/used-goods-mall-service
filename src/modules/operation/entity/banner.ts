import { BaseEntity, transformerTime } from '../../base/entity/base';
import { Column, Entity } from 'typeorm';

/**
 * 轮播图
 */
@Entity('yh_banners')
export class BannerEntity extends BaseEntity {
  @Column({ comment: '标题', length: 100 })
  title: string;

  @Column({ comment: '图片URL', length: 500 })
  imageUrl: string;

  @Column({
    comment: '跳转类型',
    type: 'smallint',
    default: 0,
    dict: ['无', '商品', '分类', '外链'],
  })
  linkType: number;

  @Column({ comment: '跳转地址', length: 500, nullable: true })
  linkUrl: string;

  @Column({ comment: '排序', default: 0 })
  sort: number;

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
