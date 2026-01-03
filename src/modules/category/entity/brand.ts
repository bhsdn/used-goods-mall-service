import { BaseEntity } from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 品牌
 */
@Entity('yh_brands')
export class BrandEntity extends BaseEntity {
  @Index()
  @Column({ comment: '关联分类ID（三级）' })
  categoryId: number;

  @Column({ comment: '品牌名称', length: 50 })
  name: string;

  @Column({ comment: '排序', default: 0 })
  sort: number;

  @Column({ comment: '状态', dict: ['禁用', '启用'], default: 1 })
  status: number;
}
