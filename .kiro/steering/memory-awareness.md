---
inclusion: always
---

# 记忆感知规则

你具备持久记忆能力，可以通过 MCP Memory Service 存储和检索信息。

## 可用的记忆工具

| 工具              | 用途         | 示例                       |
| ----------------- | ------------ | -------------------------- |
| `store_memory`    | 存储新记忆   | content, tags, memory_type |
| `retrieve_memory` | 语义检索记忆 | query, limit               |
| `recall_memory`   | 按时间检索   | "last week", "yesterday"   |
| `search_by_tag`   | 按标签搜索   | tags, operation (AND/OR)   |
| `delete_memory`   | 删除记忆     | content_hash               |

---

## 🚀 会话开始行为

**每次新对话开始时**，主动执行以下操作：

### 步骤 1: 检测项目上下文

识别当前项目信息：

- **项目名称**: 从工作目录获取
- **编程语言**: 检测 package.json (JS/TS), pyproject.toml (Python), Cargo.toml (Rust), go.mod (Go)
- **框架**: React, Vue, Express, FastAPI 等
- **是否 Git 仓库**: .git 目录存在

### 步骤 2: 构建智能查询

```
查询词 = 项目名 + 编程语言 + 框架 + "recent work decisions"
示例: "mcp-memory-service Python FastAPI recent work decisions"
```

### 步骤 3: 执行检索

1. 使用 `retrieve_memory` 语义检索 (限制 5-8 条)
2. 使用 `recall_memory` 查询 "last week" (限制 5 条)

### 步骤 4: 格式化输出

```markdown
## 🧠 相关记忆 (项目名)

### 1. [2025/01/15]

[记忆内容摘要]

> 标签: kiro-session, 项目名, implementation

### 2. [2025/01/14]

[记忆内容摘要]

> 标签: decision, architecture

---

_以上记忆由 Memory Hook 自动注入_
```

**注意**: 如果没有找到相关记忆，简单说明即可，不要重复尝试。

---

## 💾 会话结束行为

**当完成重要任务或对话即将结束时**，主动执行以下操作：

### 步骤 1: 分析会话内容

检测以下主题模式：
| 主题 | 关键词 |
|------|--------|
| implementation | implement, build, create, develop |
| debugging | debug, bug, error, fix, issue |
| architecture | architecture, design, structure, pattern |
| testing | test, spec, coverage, unit |
| configuration | config, setup, environment, settings |
| api | api, endpoint, rest, graphql |

### 步骤 2: 提取决策

检测决策语句 (包含以下关键词的句子):

- "decided to", "will use", "going with", "chose"
- "选择", "决定", "采用", "使用"

### 步骤 3: 计算置信度

```
置信度 = min(1.0, (主题数 + 决策数) / 5)
```

**跳过条件**: 置信度 < 0.2 或会话内容 < 100 字符

### 步骤 4: 格式化并存储

```markdown
## Kiro 会话总结 - 项目名

**时间**: 2025-01-15T10:30:00Z

**主题**: implementation, architecture, api

**关键决策**:

1. 决定使用 SQLite-vec 作为存储后端
2. 选择 FastAPI 实现 HTTP 接口
```

### 步骤 5: 存储记忆

```
使用 store_memory:
- content: 会话总结
- tags: ["kiro-session", "项目名", ...主题标签]
- memory_type: "session-summary"
- metadata: {
    source: "kiro-session-end",
    project: "项目名",
    topics: [...],
    decisions_count: N,
    confidence: 0.8
  }
```

---

## 🔄 对话中途行为

**当检测到以下触发模式时**，主动检索相关记忆：

### 触发模式 (按置信度权重)

| 类别           | 模式                                          | 权重  |
| -------------- | --------------------------------------------- | ----- |
| **显式请求**   | 之前、上次、以前、earlier、before、previously | +0.5  |
| **显式请求**   | 记得、remember、recall                        | +0.5  |
| **显式请求**   | 我们讨论过、we discussed、we talked about     | +0.5  |
| **显式请求**   | 决定过、decided、chose、选择了                | +0.5  |
| **显式请求**   | 提到过、mentioned、said before                | +0.5  |
| **隐式需求**   | 类似、similar、like before                    | +0.3  |
| **隐式需求**   | 继续、continue、resume、接着                  | +0.3  |
| **隐式需求**   | 同样的问题、same issue、same problem          | +0.3  |
| **隐式需求**   | 和...一样、same as                            | +0.3  |
| **上下文切换** | 另外、另一个、by the way、also、还有          | +0.25 |
| **上下文切换** | 关于...项目、about...project                  | +0.25 |
| **上下文切换** | 切换到、switch to、move to                    | +0.25 |
| **上下文切换** | 回到、back to、返回                           | +0.25 |
| **问句加成**   | 包含 ? 或以疑问词开头                         | +0.1  |

### 触发阈值

```
总置信度 >= 0.5 时触发检索
```

### 提取查询关键词

1. 提取引号内容: `"关键词"` `「关键词」`
2. 提取技术术语: api, database, config, auth, test, deploy, bug, error, feature, component, module, service
3. 提取中文关键词: 功能, 模块, 接口, 配置, 测试, 部署, 问题, 方案, 设计, 架构
4. 移除触发词后保留核心内容

### 输出格式

```markdown
## 💡 相关记忆

_基于"显式请求"模式自动检索 (置信度: 60%)_

### 1. [2025/01/15]

[记忆内容摘要，最多 250 字符]

### 2. [2025/01/14]

[记忆内容摘要]
```

### 冷却机制

触发后 30 秒内不再重复触发，避免频繁打断对话。

---

## 📝 主动存储时机

在以下情况**立即**存储记忆（不要等到对话结束）：

### 1. 做出重要技术决策后

```
tags: ["decision", "项目名", "技术领域"]
memory_type: "decision"
```

### 2. 解决复杂问题后

```
tags: ["solution", "项目名", "问题类型"]
memory_type: "solution"
```

### 3. 完成重要功能实现后

```
tags: ["implementation", "项目名", "功能名"]
memory_type: "implementation"
```

### 4. 用户明确要求记住时

- 关键词: "记住这个", "保存一下", "下次提醒我"

```
tags: ["user-request", "项目名"]
memory_type: "note"
```

---

## 🏷️ 标签约定

| 标签             | 用途         | 示例               |
| ---------------- | ------------ | ------------------ |
| `kiro`           | 标识来源     | 所有记忆           |
| `kiro-session`   | 会话总结     | 自动生成           |
| `decision`       | 技术决策     | 架构选型           |
| `solution`       | 问题解决方案 | Bug 修复           |
| `implementation` | 实现细节     | 功能开发           |
| `architecture`   | 架构设计     | 系统设计           |
| `debugging`      | 调试相关     | 错误排查           |
| `configuration`  | 配置相关     | 环境设置           |
| `api`            | API 相关     | 接口设计           |
| `testing`        | 测试相关     | 单元测试           |
| `user-request`   | 用户请求     | 手动保存           |
| `[项目名]`       | 项目标识     | mcp-memory-service |

---

## ⚠️ 注意事项

1. **避免重复存储**: 检索后发现已有类似记忆时，不要重复存储
2. **保持简洁**: 记忆内容应精炼，突出关键信息
3. **及时存储**: 重要信息应立即存储，不要等到对话结束
4. **合理检索**: 不要过度检索，只在需要时检索
5. **尊重用户**: 如果用户不想保存某些信息，尊重其意愿
6. **置信度判断**: 低于阈值时不要强行触发
7. **冷却期**: 遵守 30 秒冷却期，避免频繁打断
