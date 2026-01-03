/**
 * Kiro Memory Hook - Session End
 * 会话结束时分析对话并存储关键记忆
 */

const https = require("https");
const http = require("http");
const path = require("path");
const fs = require("fs");

// 从环境变量获取配置
const MEMORY_ENDPOINT = process.env.MEMORY_ENDPOINT || "http://127.0.0.1:8000";
const MEMORY_API_KEY = process.env.MEMORY_API_KEY || "";
const PROJECT_DIR = process.env.PROJECT_DIR || process.cwd();
const SESSION_DATA = process.env.SESSION_DATA || "";

/**
 * 分析会话内容提取关键信息
 */
function analyzeSession(sessionText) {
  const analysis = {
    topics: [],
    decisions: [],
    insights: [],
    codeChanges: [],
    confidence: 0,
  };

  if (!sessionText || sessionText.length < 100) {
    return analysis;
  }

  const lowerText = sessionText.toLowerCase();

  // 提取主题
  const topicPatterns = {
    implementation: /implement|build|create|develop/g,
    debugging: /debug|bug|error|fix|issue/g,
    architecture: /architecture|design|structure|pattern/g,
    testing: /test|spec|coverage|unit/g,
    configuration: /config|setup|environment|settings/g,
    api: /api|endpoint|rest|graphql/g,
  };

  Object.entries(topicPatterns).forEach(([topic, regex]) => {
    if (lowerText.match(regex)) {
      analysis.topics.push(topic);
    }
  });

  // 提取决策 (简化版)
  const decisionPatterns = /decided to|will use|going with|chose|选择|决定/gi;
  const sentences = sessionText.split(/[.!?。！？]+/);
  sentences.forEach((sentence) => {
    if (
      decisionPatterns.test(sentence) &&
      sentence.length > 20 &&
      sentence.length < 200
    ) {
      analysis.decisions.push(sentence.trim());
    }
  });

  // 计算置信度
  const totalItems = analysis.topics.length + analysis.decisions.length;
  analysis.confidence = Math.min(1.0, totalItems / 5);

  // 限制数量
  analysis.topics = analysis.topics.slice(0, 5);
  analysis.decisions = analysis.decisions.slice(0, 3);

  return analysis;
}

/**
 * 存储记忆到服务
 */
function storeMemory(content, tags, metadata) {
  return new Promise((resolve) => {
    try {
      const url = new URL("/api/memories", MEMORY_ENDPOINT);
      const isHttps = url.protocol === "https:";
      const requestModule = isHttps ? https : http;

      const postData = JSON.stringify({
        content: content,
        tags: tags,
        memory_type: "session-summary",
        metadata: metadata,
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
        timeout: 10000,
      };

      if (isHttps) {
        options.rejectUnauthorized = false;
      }

      const req = requestModule.request(options, (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            resolve({ success: false, error: "Parse error" });
          }
        });
      });

      req.on("error", (e) => resolve({ success: false, error: e.message }));
      req.on("timeout", () => {
        req.destroy();
        resolve({ success: false, error: "Timeout" });
      });
      req.write(postData);
      req.end();
    } catch (error) {
      resolve({ success: false, error: error.message });
    }
  });
}

/**
 * 格式化会话总结
 */
function formatSessionSummary(analysis, projectName) {
  let summary = `## Kiro 会话总结 - ${projectName}\n\n`;
  summary += `**时间**: ${new Date().toISOString()}\n\n`;

  if (analysis.topics.length > 0) {
    summary += `**主题**: ${analysis.topics.join(", ")}\n\n`;
  }

  if (analysis.decisions.length > 0) {
    summary += `**关键决策**:\n`;
    analysis.decisions.forEach((d, i) => {
      summary += `${i + 1}. ${d}\n`;
    });
    summary += "\n";
  }

  return summary;
}

/**
 * 主函数
 */
async function main() {
  try {
    const projectName = path.basename(PROJECT_DIR);

    // 尝试从环境变量或 stdin 获取会话数据
    let sessionText = SESSION_DATA;

    if (!sessionText && !process.stdin.isTTY) {
      // 从 stdin 读取
      const chunks = [];
      for await (const chunk of process.stdin) {
        chunks.push(chunk);
      }
      sessionText = Buffer.concat(chunks).toString("utf8");
    }

    if (!sessionText || sessionText.length < 100) {
      console.log("[Memory Hook] 会话内容过短，跳过存储");
      return;
    }

    // 分析会话
    const analysis = analyzeSession(sessionText);

    if (analysis.confidence < 0.2) {
      console.log("[Memory Hook] 分析置信度过低，跳过存储");
      return;
    }

    // 格式化总结
    const summary = formatSessionSummary(analysis, projectName);

    // 构建标签
    const tags = ["kiro-session", projectName, ...analysis.topics.slice(0, 3)];

    // 存储记忆
    const result = await storeMemory(summary, tags, {
      source: "kiro-session-end-hook",
      project: projectName,
      topics: analysis.topics,
      decisions_count: analysis.decisions.length,
      confidence: analysis.confidence,
    });

    if (result.success || result.content_hash) {
      console.log(
        `[Memory Hook] ✅ 会话记忆已保存 (${analysis.topics.length} 主题, ${analysis.decisions.length} 决策)`
      );
    } else {
      console.log(
        `[Memory Hook] ⚠️ 保存失败: ${result.error || "Unknown error"}`
      );
    }
  } catch (error) {
    console.error(`[Memory Hook Error] ${error.message}`);
  }
}

main();
