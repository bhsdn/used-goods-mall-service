import { BaseEntity, transformerJson } from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 分类参数
 */
@Entity('yh_category_params')
export class CategoryParamEntity extends BaseEntity {
  @Index()
  @Column({ comment: '关联分类ID（三级）' })
  categoryId: number;

  @Column({ comment: '参数名称', length: 50 })
  name: string;

  @Column({ comment: '类型', dict: ['', '文本', '数字', '单选', '多选'], default: 1 })
  type: number;

  @Column({ comment: '选项值', type: 'json', nullable: true, transformer: transformerJson })
  options: string[];

  @Column({ comment: '是否可筛选', default: false })
  isFilterable: boolean;

  @Column({ comment: '排序', default: 0 })
  sort: number;
}
