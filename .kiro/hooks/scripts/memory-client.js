/**
 * Kiro Memory Client
 * 统一的记忆服务客户端，支持 HTTP API
 */

const https = require("https");
const http = require("http");

class MemoryClient {
  constructor(config = {}) {
    this.endpoint =
      config.endpoint || process.env.MEMORY_ENDPOINT || "http://127.0.0.1:8000";
    this.apiKey = config.apiKey || process.env.MEMORY_API_KEY || "";
    this.timeout = config.timeout || 5000;
  }

  /**
   * 发送 HTTP 请求
   */
  _request(method, path, data = null) {
    return new Promise((resolve, reject) => {
      try {
        const url = new URL(path, this.endpoint);
        const isHttps = url.protocol === "https:";
        const requestModule = isHttps ? https : http;

        const options = {
          hostname: url.hostname,
          port: url.port || (isHttps ? 443 : 8000),
          path: url.pathname + url.search,
          method: method,
          headers: {
            "Content-Type": "application/json",
            "X-API-Key": this.apiKey,
          },
          timeout: this.timeout,
        };

        if (isHttps) {
          options.rejectUnauthorized = false;
        }

        const req = requestModule.request(options, (res) => {
          let body = "";
          res.on("data", (chunk) => (body += chunk));
          res.on("end", () => {
            try {
              const response = JSON.parse(body);
              if (res.statusCode >= 200 && res.statusCode < 300) {
                resolve(response);
              } else {
                reject(new Error(response.error || `HTTP ${res.statusCode}`));
              }
            } catch (e) {
              reject(new Error("Invalid JSON response"));
            }
          });
        });

        req.on("error", reject);
        req.on("timeout", () => {
          req.destroy();
          reject(new Error("Request timeout"));
        });

        if (data) {
          const postData = JSON.stringify(data);
          req.setHeader("Content-Length", Buffer.byteLength(postData));
          req.write(postData);
        }
        req.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * 健康检查
   */
  async checkHealth() {
    try {
      const result = await this._request("GET", "/api/health");
      return { success: true, data: result };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * 语义搜索记忆
   */
  async search(query, limit = 10) {
    try {
      const result = await this._request("POST", "/api/search", {
        query: query,
        n_results: limit,
      });

      if (result.results && Array.isArray(result.results)) {
        return result.results.map((r) => ({
          ...r.memory,
          similarity_score: r.similarity_score,
        }));
      }
      return [];
    } catch (error) {
      console.error("[MemoryClient] Search error:", error.message);
      return [];
    }
  }

  /**
   * 按时间搜索记忆
   */
  async searchByTime(timeQuery, limit = 10, semanticQuery = null) {
    try {
      const payload = {
        query: timeQuery,
        n_results: limit,
      };
      if (semanticQuery) {
        payload.semantic_query = semanticQuery;
      }

      const result = await this._request(
        "POST",
        "/api/search/by-time",
        payload
      );

      if (result.results && Array.isArray(result.results)) {
        return result.results.map((r) => r.memory || r);
      }
      return [];
    } catch (error) {
      console.error("[MemoryClient] Time search error:", error.message);
      return [];
    }
  }

  /**
   * 按标签搜索记忆
   */
  async searchByTags(tags, operation = "OR", limit = 10) {
    try {
      const result = await this._request("POST", "/api/search/by-tags", {
        tags: Array.isArray(tags) ? tags : [tags],
        operation: operation,
        n_results: limit,
      });

      if (result.results && Array.isArray(result.results)) {
        return result.results.map((r) => r.memory || r);
      }
      return [];
    } catch (error) {
      console.error("[MemoryClient] Tag search error:", error.message);
      return [];
    }
  }

  /**
   * 存储记忆
   */
  async store(content, tags = [], memoryType = "note", metadata = {}) {
    try {
      const result = await this._request("POST", "/api/memories", {
        content: content,
        tags: tags,
        memory_type: memoryType,
        metadata: metadata,
      });
      return { success: true, ...result };
    } catch (error) {
      console.error("[MemoryClient] Store error:", error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * 删除记忆
   */
  async delete(contentHash) {
    try {
      await this._request("DELETE", `/api/memories/${contentHash}`);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

module.exports = { MemoryClient };
