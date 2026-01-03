/**
 * Kiro Memory Hook - Session Start
 * 会话开始时检索相关记忆并输出到 Agent 上下文
 */

const https = require("https");
const http = require("http");
const path = require("path");
const fs = require("fs");

// 从环境变量获取配置
const MEMORY_ENDPOINT = process.env.MEMORY_ENDPOINT || "http://127.0.0.1:8000";
const MEMORY_API_KEY = process.env.MEMORY_API_KEY || "";
const PROJECT_DIR = process.env.PROJECT_DIR || process.cwd();
const MAX_MEMORIES = parseInt(process.env.MAX_MEMORIES || "5", 10);

/**
 * 检测项目上下文
 */
function detectProjectContext(projectDir) {
  const context = {
    name: path.basename(projectDir),
    language: "Unknown",
    frameworks: [],
    isGitRepo: false,
  };

  try {
    // 检测 Git 仓库
    if (fs.existsSync(path.join(projectDir, ".git"))) {
      context.isGitRepo = true;
    }

    // 检测 package.json (Node.js)
    const packageJsonPath = path.join(projectDir, "package.json");
    if (fs.existsSync(packageJsonPath)) {
      context.language = "JavaScript/TypeScript";
      try {
        const pkg = JSON.parse(fs.readFileSync(packageJsonPath, "utf8"));
        const deps = { ...pkg.dependencies, ...pkg.devDependencies };
        if (deps.react) context.frameworks.push("React");
        if (deps.vue) context.frameworks.push("Vue");
        if (deps.express) context.frameworks.push("Express");
        if (deps.typescript) context.language = "TypeScript";
      } catch (e) {
        /* ignore */
      }
    }

    // 检测 pyproject.toml (Python)
    if (fs.existsSync(path.join(projectDir, "pyproject.toml"))) {
      context.language = "Python";
    }

    // 检测 Cargo.toml (Rust)
    if (fs.existsSync(path.join(projectDir, "Cargo.toml"))) {
      context.language = "Rust";
    }

    // 检测 go.mod (Go)
    if (fs.existsSync(path.join(projectDir, "go.mod"))) {
      context.language = "Go";
    }
  } catch (error) {
    console.error(`[Memory Hook] 项目检测错误: ${error.message}`);
  }

  return context;
}

/**
 * 查询记忆服务
 */
function queryMemories(query, limit) {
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
        timeout: 5000,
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
function formatMemoriesForContext(memories, projectContext) {
  if (!memories || memories.length === 0) {
    return null;
  }

  let output = `## 🧠 相关记忆 (${projectContext.name})\n\n`;

  memories.forEach((memory, index) => {
    const content = memory.content || memory.preview || "";
    const tags = memory.tags || [];
    const created = memory.created_at
      ? new Date(memory.created_at * 1000).toLocaleDateString("zh-CN")
      : "";

    output += `### ${index + 1}. ${created ? `[${created}]` : ""}\n`;
    output += `${content.substring(0, 300)}${
      content.length > 300 ? "..." : ""
    }\n`;
    if (tags.length > 0) {
      output += `> 标签: ${tags.slice(0, 5).join(", ")}\n`;
    }
    output += "\n";
  });

  output += `---\n*以上记忆由 Memory Hook 自动注入*\n`;

  return output;
}

/**
 * 主函数
 */
async function main() {
  try {
    // 检测项目上下文
    const projectContext = detectProjectContext(PROJECT_DIR);

    // 构建查询
    const query = `${projectContext.name} ${
      projectContext.language
    } ${projectContext.frameworks.join(" ")} recent work decisions`;

    // 查询记忆
    const memories = await queryMemories(query, MAX_MEMORIES);

    if (memories.length > 0) {
      const output = formatMemoriesForContext(memories, projectContext);
      if (output) {
        console.log(output);
      }
    } else {
      console.log(`<!-- 未找到与 ${projectContext.name} 相关的记忆 -->`);
    }
  } catch (error) {
    console.error(`[Memory Hook Error] ${error.message}`);
    process.exit(1);
  }
}

main();
