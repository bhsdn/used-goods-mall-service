import { BaseEntity } from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 商品参数
 */
@Entity('yh_goods_params')
export class GoodsParamEntity extends BaseEntity {
  @Index()
  @Column({ comment: '商品ID' })
  goodsId: number;

  @Column({ comment: '参数配置ID', nullable: true })
  paramId: number;

  @Column({ comment: '参数名', length: 50 })
  paramName: string;

  @Column({ comment: '参数值', length: 200 })
  paramValue: string;
}
