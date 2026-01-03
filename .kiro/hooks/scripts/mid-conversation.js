/**
 * Kiro Memory Hook - Mid-Conversation
 * 对话中途智能触发记忆检索
 */

const https = require("https");
const http = require("http");

// 配置
const MEMORY_ENDPOINT = process.env.MEMORY_ENDPOINT || "http://127.0.0.1:8000";
const MEMORY_API_KEY = process.env.MEMORY_API_KEY || "";
const COOLDOWN_MS = 30000; // 30秒冷却

// 状态
let lastTriggerTime = 0;

/**
 * 触发模式定义
 */
const TRIGGER_PATTERNS = {
  // 显式记忆请求 - 高置信度
  explicit: [
    /之前|上次|以前|earlier|before|previously/i,
    /记得|remember|recall/i,
    /我们讨论过|we discussed|we talked about/i,
    /决定过|decided|chose|选择了/i,
    /提到过|mentioned|said before/i,
  ],
  // 隐式记忆需求 - 中置信度
  implicit: [
    /类似|similar|like before/i,
    /继续|continue|resume|接着/i,
    /同样的问题|same issue|same problem/i,
    /和.*一样|same as/i,
  ],
  // 上下文切换 - 中置信度
  contextShift: [
    /另外|另一个|by the way|also|还有/i,
    /关于.*项目|about.*project/i,
    /切换到|switch to|move to/i,
    /回到|back to|返回/i,
  ],
};

/**
 * 分析消息是否需要触发记忆检索
 */
function analyzeMessage(message) {
  const result = {
    shouldTrigger: false,
    confidence: 0,
    category: null,
    matchedPattern: null,
    reasoning: [],
  };

  if (!message || message.length < 5) {
    return result;
  }

  // 检查冷却期
  if (Date.now() - lastTriggerTime < COOLDOWN_MS) {
    result.reasoning.push("冷却期内，跳过触发");
    return result;
  }

  // 检测显式请求 (高权重)
  for (const pattern of TRIGGER_PATTERNS.explicit) {
    if (pattern.test(message)) {
      result.confidence += 0.5;
      result.category = "explicit";
      result.matchedPattern = pattern.toString();
      result.reasoning.push(`检测到显式记忆请求: ${pattern}`);
      break;
    }
  }

  // 检测隐式需求 (中权重)
  for (const pattern of TRIGGER_PATTERNS.implicit) {
    if (pattern.test(message)) {
      result.confidence += 0.3;
      if (!result.category) result.category = "implicit";
      result.reasoning.push(`检测到隐式记忆需求: ${pattern}`);
      break;
    }
  }

  // 检测上下文切换 (中权重)
  for (const pattern of TRIGGER_PATTERNS.contextShift) {
    if (pattern.test(message)) {
      result.confidence += 0.25;
      if (!result.category) result.category = "contextShift";
      result.reasoning.push(`检测到上下文切换: ${pattern}`);
      break;
    }
  }

  // 问句加成
  if (
    /[?？]/.test(message) ||
    /^(what|how|why|when|where|是否|怎么|为什么|什么)/i.test(message)
  ) {
    result.confidence += 0.1;
    result.reasoning.push("问句模式加成");
  }

  // 决策阈值
  const threshold = 0.5;
  result.shouldTrigger = result.confidence >= threshold;

  if (result.shouldTrigger) {
    lastTriggerTime = Date.now();
  }

  return result;
}

/**
 * 从消息中提取查询关键词
 */
function extractQueryTerms(message, category) {
  const terms = [];

  // 提取引号内容
  const quoted = message.match(/["'「」『』]([^"'「」『』]+)["'「」『』]/g);
  if (quoted) {
    terms.push(...quoted.map((q) => q.replace(/["'「」『』]/g, "")));
  }

  // 提取技术关键词
  const techTerms = message.match(
    /\b(api|database|config|auth|test|deploy|bug|error|feature|component|module|service)\b/gi
  );
  if (techTerms) {
    terms.push(...techTerms);
  }

  // 提取中文关键词
  const cnTerms = message.match(
    /(功能|模块|接口|配置|测试|部署|问题|方案|设计|架构)/g
  );
  if (cnTerms) {
    terms.push(...cnTerms);
  }

  // 如果没有提取到，使用消息的核心部分
  if (terms.length === 0) {
    // 移除触发词，保留核心内容
    let core = message
      .replace(/之前|上次|以前|记得|我们|讨论过|提到过|决定过/g, "")
      .replace(
        /earlier|before|previously|remember|we|discussed|mentioned/gi,
        ""
      )
      .trim();
    if (core.length > 5) {
      terms.push(core.substring(0, 50));
    }
  }

  return terms.slice(0, 5); // 最多5个关键词
}

/**
 * 查询记忆服务
 */
function queryMemories(query, limit = 5) {
  return new Promise((resolve) => {
    try {
      const url = new URL("/api/search", MEMORY_ENDPOINT);
      const isHttps = url.protocol === "https:";
      const requestModule = isHttps ? https : http;

      const postData = JSON.stringify({
        query: query,
        n_results: limit,
      });

      const options = {
        hostname: url.hostname,
        port: url.port || (isHttps ? 443 : 8000),
        path: url.pathname,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(postData),
          "X-API-Key": MEMORY_API_KEY,
        },
        timeout: 3000,
      };

      if (isHttps) {
        options.rejectUnauthorized = false;
      }

      const req = requestModule.request(options, (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          try {
            const response = JSON.parse(data);
            if (response.results && Array.isArray(response.results)) {
              resolve(response.results.map((r) => r.memory || r));
            } else {
              resolve([]);
            }
          } catch (e) {
            resolve([]);
          }
        });
      });

      req.on("error", () => resolve([]));
      req.on("timeout", () => {
        req.destroy();
        resolve([]);
      });
      req.write(postData);
      req.end();
    } catch (error) {
      resolve([]);
    }
  });
}

/**
 * 格式化记忆输出
 */
function formatMemories(memories, analysis) {
  if (!memories || memories.length === 0) {
    return null;
  }

  let output = `## 💡 相关记忆\n\n`;
  output += `*基于"${analysis.category}"模式自动检索 (置信度: ${(
    analysis.confidence * 100
  ).toFixed(0)}%)*\n\n`;

  memories.forEach((memory, index) => {
    const content = memory.content || memory.preview || "";
    const created = memory.created_at
      ? new Date(memory.created_at * 1000).toLocaleDateString("zh-CN")
      : "";

    output += `### ${index + 1}. ${created ? `[${created}]` : ""}\n`;
    output += `${content.substring(0, 250)}${
      content.length > 250 ? "..." : ""
    }\n\n`;
  });

  return output;
}

/**
 * 主函数
 */
async function main() {
  try {
    // 从环境变量或 stdin 获取用户消息
    let userMessage = process.env.USER_MESSAGE || "";

    if (!userMessage && !process.stdin.isTTY) {
      const chunks = [];
      for await (const chunk of process.stdin) {
        chunks.push(chunk);
      }
      userMessage = Buffer.concat(chunks).toString("utf8");
    }

    if (!userMessage) {
      console.log("<!-- 无用户消息 -->");
      return;
    }

    // 分析消息
    const analysis = analyzeMessage(userMessage);

    if (!analysis.shouldTrigger) {
      // 不触发时静默退出
      if (process.env.DEBUG) {
        console.log(`<!-- 未触发: ${analysis.reasoning.join(", ")} -->`);
      }
      return;
    }

    // 提取查询词
    const queryTerms = extractQueryTerms(userMessage, analysis.category);
    const query = queryTerms.join(" ") || "recent decisions work";

    // 查询记忆
    const memories = await queryMemories(query, 5);

    if (memories.length > 0) {
      const output = formatMemories(memories, analysis);
      if (output) {
        console.log(output);
      }
    } else {
      console.log(`<!-- 未找到相关记忆 (查询: ${query}) -->`);
    }
  } catch (error) {
    console.error(`[Mid-Conversation Hook Error] ${error.message}`);
  }
}

// 导出供测试使用
module.exports = {
  analyzeMessage,
  extractQueryTerms,
  TRIGGER_PATTERNS,
};

// 直接运行
if (require.main === module) {
  main();
}
