import { CoolEps } from '@cool-midway/core';
import {
  Config,
  Inject,
  Provide,
  Scope,
  ScopeEnum,
  getClassMetadata,
  listModule,
  CONTROLLER_KEY,
  getClassExtendedMetadata,
} from '@midwayjs/core';
import * as _ from 'lodash';

// 参数装饰器的元数据 key
const INJECT_CUSTOM_PARAM = 'inject_custom_param';
const WEB_ROUTER_PARAM_KEY = 'web:router_param';

/**
 * 构建文档
 */
@Provide()
@Scope(ScopeEnum.Singleton)
export class SwaggerBuilder {
  @Config('module.swagger.base')
  swaggerBase;

  @Inject()
  eps: CoolEps;

  json = {};

  @Config('cool.eps')
  epsConfig: boolean;

  // 存储路由参数信息: key = prefix + path, value = params[]
  routerParams: Map<string, any[]> = new Map();

  /**
   * 初始化
   */
  async init() {
    if (this.epsConfig) {
      await this.collectRouterParams();
      this.build();
    }
  }

  /**
   * 收集所有路由的参数信息
   */
  async collectRouterParams() {
    const controllers = listModule(CONTROLLER_KEY);

    for (const controller of controllers) {
      const controllerMeta = getClassMetadata(CONTROLLER_KEY, controller);
      const prefix = controllerMeta?.prefix || '';

      // 获取该 Controller 所有方法的参数元数据
      const paramsMeta = getClassExtendedMetadata(
        INJECT_CUSTOM_PARAM,
        controller
      );

      // 获取该 Controller 所有路由元数据 (存储在类上，是一个数组)
      const routersMeta =
        getClassExtendedMetadata('web:router', controller) || [];

      if (!paramsMeta) continue;

      // paramsMeta 是按方法名分组的对象
      for (const methodName of Object.keys(paramsMeta)) {
        const methodParams = paramsMeta[methodName] || [];

        // 从路由数组中找到对应方法的路由信息
        const routerMeta = routersMeta.find(r => r.method === methodName);

        if (routerMeta && methodParams.length > 0) {
          const path = routerMeta.path || `/${methodName}`;
          const method = routerMeta.requestMethod || 'get';
          const fullPath = `${prefix === '/' ? '' : prefix}${path}`;
          const key = `${method.toUpperCase()}:${fullPath}`;

          // 获取方法参数类型
          const paramTypes =
            Reflect.getMetadata(
              'design:paramtypes',
              controller.prototype,
              methodName
            ) || [];

          // 解析参数信息
          const params = methodParams
            .filter(p => p.key === WEB_ROUTER_PARAM_KEY)
            .map(p => {
              const paramType = paramTypes[p.parameterIndex];
              const typeName = paramType?.name?.toLowerCase() || 'string';

              // 如果是 body 类型且没有 propertyData，说明是整个 DTO
              if (p.metadata?.type === 'body' && !p.metadata?.propertyData) {
                // 解析 DTO 类的属性
                const dtoProperties = this.parseDtoClass(paramType);
                return {
                  index: p.parameterIndex,
                  type: p.metadata?.type,
                  propertyData: null, // 整个 DTO
                  paramType: typeName,
                  dtoClass: paramType,
                  dtoProperties,
                };
              }

              return {
                index: p.parameterIndex,
                type: p.metadata?.type,
                propertyData: p.metadata?.propertyData,
                paramType: typeName,
                dtoClass: null,
                dtoProperties: null,
              };
            });

          if (params.length > 0) {
            this.routerParams.set(key, params);
          }
        }
      }
    }
  }

  /**
   * 解析 DTO 类的属性
   */
  parseDtoClass(dtoClass: any): any[] {
    if (!dtoClass || typeof dtoClass !== 'function') {
      return [];
    }

    const properties: any[] = [];

    // @Rule 使用 attachClassMetadata 存储，需要用 getClassExtendedMetadata 获取
    const rules = getClassExtendedMetadata('common:rules', dtoClass);

    if (rules && typeof rules === 'object') {
      for (const propName of Object.keys(rules)) {
        // 获取属性类型
        const designType = Reflect.getMetadata(
          'design:type',
          dtoClass.prototype,
          propName
        );
        const typeName = designType?.name?.toLowerCase() || 'string';

        // 从 Joi schema 中获取 required 信息
        let required = false;
        const joiSchema = rules[propName];
        if (joiSchema && typeof joiSchema.describe === 'function') {
          const description = joiSchema.describe();
          // Joi schema 的 flags.presence === 'required' 表示必填
          required = description?.flags?.presence === 'required';
        }

        properties.push({
          name: propName,
          type: typeName,
          required,
        });
      }
    }

    return properties;
  }

  /**
   * 构建文档
   */
  async build() {
    const epsData = {
      app: this.eps.app || [],
      admin: this.eps.admin || [],
      module: this.eps.module || {},
    };
    this.json = this.convertToSwagger(epsData);
  }

  /**
   * Epss转换为Swagger
   * @param dataJson
   * @returns
   */
  convertToSwagger(dataJson) {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const self = this;
    const swagger = {
      ...this.swaggerBase,
      paths: {},
      tags: Object.keys(dataJson.module)
        .filter(item => item != 'swagger')
        .map(moduleKey => {
          return {
            key: moduleKey,
            name: dataJson.module[moduleKey].name || '',
            description: dataJson.module[moduleKey].description || '',
          };
        }),
    };

    // 添加组件
    function addComponentSchemas(data) {
      if (_.isEmpty(data.name)) return;
      const schema = {
        type: 'object',
        properties: {},
        required: [],
      };

      data.columns.forEach(column => {
        const swaggerType = mapTypeToSwagger(column.type);
        schema.properties[column.propertyName] = {
          type: swaggerType,
          description: column.comment,
        };

        if (!column.nullable) {
          schema.required.push(column.propertyName);
        }
      });

      swagger.components.schemas[data.name] = schema;
      return data.name;
    }

    // 转换类型
    function mapTypeToSwagger(type) {
      const typeMapping = {
        string: 'string',
        number: 'number',
        bigint: 'integer',
        datetime: 'string',
      };
      return typeMapping[type] || 'string';
    }

    // 转换参数类型到 Swagger 类型
    function paramTypeToSwagger(typeName: string) {
      const typeMap = {
        number: 'integer',
        string: 'string',
        boolean: 'boolean',
        array: 'array',
        object: 'object',
      };
      return typeMap[typeName] || 'string';
    }

    // 根据参数名推断数组元素类型
    function inferArrayItemType(propertyName: string): string {
      const name = propertyName.toLowerCase();
      // 包含 id/ids 的通常是数字数组
      if (name.includes('id')) {
        return 'integer';
      }
      // 包含 name/title/code 的通常是字符串数组
      if (
        name.includes('name') ||
        name.includes('title') ||
        name.includes('code') ||
        name.includes('tag')
      ) {
        return 'string';
      }
      // 默认为 integer（大多数场景是 ID 数组）
      return 'integer';
    }

    // 添加请求体
    function addRequest(path, schemas, data, fullPath, method) {
      // 获取该路由的参数信息
      const key = `${method.toUpperCase()}:${fullPath}`;
      const params = self.routerParams.get(key) || [];

      // 处理 Query 参数
      const queryParams = params.filter(p => p.type === 'query');
      if (queryParams.length > 0) {
        data.parameters = data.parameters || [];
        for (const qp of queryParams) {
          if (qp.propertyData) {
            const swaggerType = paramTypeToSwagger(qp.paramType);
            if (swaggerType === 'array') {
              data.parameters.push({
                name: qp.propertyData,
                in: 'query',
                description: qp.propertyData,
                required: false,
                schema: {
                  type: 'array',
                  items: { type: inferArrayItemType(qp.propertyData) },
                },
              });
            } else {
              data.parameters.push({
                name: qp.propertyData,
                in: 'query',
                description: qp.propertyData,
                required: false,
                schema: {
                  type: swaggerType,
                },
              });
            }
          }
        }
      }

      // 处理 Body 参数
      const bodyParams = params.filter(p => p.type === 'body');
      if (bodyParams.length > 0 && method.toLowerCase() === 'post') {
        const properties = {};
        const requiredFields: string[] = [];

        for (const bp of bodyParams) {
          // 如果是整个 DTO 对象
          if (!bp.propertyData && bp.dtoProperties) {
            for (const prop of bp.dtoProperties) {
              const swaggerType = paramTypeToSwagger(prop.type);
              if (swaggerType === 'array') {
                properties[prop.name] = {
                  type: 'array',
                  description: prop.name,
                  items: { type: inferArrayItemType(prop.name) },
                };
              } else {
                properties[prop.name] = {
                  type: swaggerType,
                  description: prop.name,
                };
              }
              if (prop.required) {
                requiredFields.push(prop.name);
              }
            }
          } else if (bp.propertyData) {
            // 单个属性
            const swaggerType = paramTypeToSwagger(bp.paramType);
            if (swaggerType === 'array') {
              properties[bp.propertyData] = {
                type: 'array',
                description: bp.propertyData,
                items: { type: inferArrayItemType(bp.propertyData) },
              };
            } else {
              properties[bp.propertyData] = {
                type: swaggerType,
                description: bp.propertyData,
              };
            }
          }
        }

        if (Object.keys(properties).length > 0) {
          const schema: any = {
            type: 'object',
            properties,
          };
          if (requiredFields.length > 0) {
            schema.required = requiredFields;
          }
          data.requestBody = {
            description: '请求体',
            required: true,
            content: {
              'application/json': {
                schema,
              },
            },
          };
        }
      }

      // 处理基础 CRUD 接口
      if (path == '/info' || path == '/list' || path == '/page') {
        if (path == '/info') {
          data.parameters = [
            {
              name: 'id',
              in: 'query',
              description: 'ID',
              required: true,
              schema: {
                type: 'integer',
              },
            },
          ];
        } else {
          data.requestBody = {
            description: '动态请求体',
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties:
                    path == '/page'
                      ? {
                          page: {
                            type: 'integer',
                            description: '第几页',
                            default: 1,
                          },
                          size: {
                            type: 'integer',
                            description: '每页大小',
                            default: 20,
                          },
                        }
                      : {},
                },
              },
            },
          };
        }
        data.responses = {
          '200': {
            description: '成功响应',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    code: {
                      type: 'integer',
                      description: '状态码',
                    },
                    message: {
                      type: 'string',
                      description: '响应消息',
                    },
                    data: {
                      $ref: `#/components/schemas/${schemas}`,
                    },
                  },
                },
              },
            },
          },
        };
      }
      if (path == '/add' || path == '/update') {
        data.requestBody = {
          description: schemas,
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: `#/components/schemas/${schemas}`,
              },
            },
          },
        };
        data.responses = {
          '200': {
            description: '成功响应',
            content: {
              'application/json': {
                example: {
                  code: 1000,
                  message: 'success',
                  data: {
                    id: 6,
                  },
                },
              },
            },
          },
        };
      }
      if (path == '/delete') {
        data.requestBody = {
          description: schemas,
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  ids: {
                    type: 'array',
                    description: 'ID数组',
                    items: {
                      type: 'integer',
                    },
                  },
                },
              },
            },
          },
        };
        data.responses = {
          '200': {
            description: '成功响应',
            content: {
              'application/json': {
                example: {
                  code: 1000,
                  message: 'success',
                },
              },
            },
          },
        };
      }
    }

    // 处理每个模块下的API接口
    function processModuleApis(moduleApis, moduleName) {
      moduleApis.forEach(module => {
        const schemas = addComponentSchemas({
          name: module.name,
          columns: module.columns,
        });
        if (Array.isArray(module.api)) {
          module.api.forEach(api => {
            const fullPath = `${api.prefix == '/' ? '' : api.prefix}${
              api.path
            }`;
            const method = api.method.toLowerCase();

            if (!swagger.paths[fullPath]) {
              swagger.paths[fullPath] = {};
            }

            swagger.paths[fullPath][method] = {
              summary:
                `【${module.info.type.description || module.info.type.name}】` +
                  api.summary || '',
              security: api.ignoreToken
                ? []
                : [
                    {
                      ApiKeyAuth: [],
                    },
                  ],
              tags: [moduleName || '其他'],
              requestBody:
                method == 'post'
                  ? {
                      description: '请求体',
                      required: true,
                      content: {
                        'application/json': {
                          schema: {
                            type: 'object',
                            properties: {},
                          },
                        },
                      },
                    }
                  : undefined,
              responses: schemas
                ? {
                    '200': {
                      description: 'Success response',
                      content: {
                        'application/json': {
                          schema: {
                            $ref: `#/components/schemas/${schemas}`,
                          },
                        },
                      },
                    },
                  }
                : {},
            };
            addRequest(
              api.path,
              schemas,
              swagger.paths[fullPath][method],
              fullPath,
              method
            );
          });
        }
      });
    }

    // 遍历app和admin中的所有模块
    Object.keys(dataJson.app).forEach(moduleKey => {
      if (Array.isArray(dataJson.app[moduleKey])) {
        processModuleApis(
          dataJson.app[moduleKey],
          dataJson.module[moduleKey]?.name
        );
      }
    });
    Object.keys(dataJson.admin).forEach(moduleKey => {
      if (Array.isArray(dataJson.admin[moduleKey])) {
        processModuleApis(
          dataJson.admin[moduleKey],
          dataJson.module[moduleKey]?.name
        );
      }
    });

    return swagger;
  }
}
