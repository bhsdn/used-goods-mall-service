import { BaseEntity } from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 分类信息
 */
@Entity('yh_categories')
export class CategoryEntity extends BaseEntity {
  @Index()
  @Column({ comment: '父级ID，0为顶级', default: 0 })
  parentId: number;

  @Column({ comment: '分类名称', length: 50 })
  name: string;

  @Column({ comment: '图标URL', length: 255, nullable: true })
  icon: string;

  @Column({ comment: '层级', dict: ['', '一级', '二级', '三级'], default: 1 })
  level: number;

  @Column({ comment: '排序', default: 0 })
  sort: number;

  @Column({ comment: '状态', dict: ['禁用', '启用'], default: 1 })
  status: number;
}
