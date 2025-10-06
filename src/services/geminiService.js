import { GoogleGenerativeAI } from "@google/generative-ai";

export class GeminiService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    this.genAI = this.apiKey ? new GoogleGenerativeAI(this.apiKey) : null;
    this.model = null;

    if (this.genAI) {
      this.model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      console.log("✅ Gemini AI service initialized");
    } else {
      console.log("⚠️ Gemini API key not found. AI features will be disabled.");
    }
  }

  async generateSummary(text, maxLength = 200) {
    if (!this.model) {
      return this.fallbackSummary(text, maxLength);
    }

    try {
      const prompt = `
Hãy tóm tắt nội dung sau thành một đoạn văn ngắn gọn, dễ hiểu cho lập trình viên tiếng Việt.
Tối đa ${maxLength} ký tự.
Tập trung vào các điểm chính và giá trị thực tế:

${text}

Tóm tắt:`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      let summary = response.text().trim();

      // Ensure summary doesn't exceed max length
      if (summary.length > maxLength) {
        summary = summary.substring(0, maxLength - 3) + "...";
      }

      return summary;
    } catch (error) {
      console.error("❌ Lỗi Gemini generateSummary:", error);
      return this.fallbackSummary(text, maxLength);
    }
  }

  async generateTechTip(topic = "general programming") {
    if (!this.model) {
      return this.fallbackTip(topic);
    }

    try {
      const prompt = `
Tạo một programming tip hữu ích về chủ đề "${topic}" cho lập trình viên.
Yêu cầu:
- Viết bằng tiếng Việt
- Bao gồm code examples nếu có thể
- Thực tế và áp dụng được
- Độ dài khoảng 300-500 ký tự
- Format: Title và Content riêng biệt

Trả về theo format JSON:
{
  "title": "Tiêu đề tip",
  "content": "Nội dung chi tiết với code examples",
  "difficulty": "Beginner/Intermediate/Advanced",
  "tags": ["tag1", "tag2", "tag3"]
}`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text().trim();

      // Try to parse JSON response
      try {
        const tipData = JSON.parse(text);
        return {
          title: tipData.title || "Programming Tip",
          content: tipData.content || text,
          difficulty: tipData.difficulty || "General",
          language: this.detectLanguageFromTopic(topic),
          tags: Array.isArray(tipData.tags) ? tipData.tags : [topic],
        };
      } catch (parseError) {
        // If JSON parsing fails, use the text as content
        return {
          title: `💡 ${topic} Programming Tip`,
          content: text,
          difficulty: "General",
          language: this.detectLanguageFromTopic(topic),
          tags: [topic],
        };
      }
    } catch (error) {
      console.error("❌ Lỗi Gemini generateTechTip:", error);
      return this.fallbackTip(topic);
    }
  }

  async analyzeTechTrends(newsArticles) {
    if (!this.model || !newsArticles || newsArticles.length === 0) {
      return this.fallbackTrends();
    }

    try {
      const articlesText = newsArticles
        .slice(0, 10) // Limit to avoid token limits
        .map((article) => `${article.title}: ${article.description}`)
        .join("\n\n");

      const prompt = `
Phân tích các bài báo công nghệ sau và xác định 5 xu hướng công nghệ đang nổi bật:

${articlesText}

Hãy trả về danh sách 5 xu hướng theo format JSON:
[
  {
    "name": "Tên công nghệ/xu hướng",
    "category": "Loại công nghệ", 
    "description": "Mô tả ngắn gọn",
    "popularity_score": số từ 1-100
  }
]

Chỉ trả về JSON array, không có text khác.`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text().trim();

      try {
        const trends = JSON.parse(text);
        return Array.isArray(trends) ? trends : this.fallbackTrends();
      } catch (parseError) {
        console.error("❌ Lỗi parse trends JSON:", parseError);
        return this.fallbackTrends();
      }
    } catch (error) {
      console.error("❌ Lỗi Gemini analyzeTechTrends:", error);
      return this.fallbackTrends();
    }
  }

  async enhanceNewsDescription(title, originalDescription) {
    if (!this.model) {
      return originalDescription;
    }

    try {
      const prompt = `
Cải thiện mô tả bài báo công nghệ sau để phù hợp với lập trình viên Việt Nam:

Tiêu đề: ${title}
Mô tả gốc: ${originalDescription}

Yêu cầu:
- Viết lại bằng tiếng Việt tự nhiên
- Tối đa 300 ký tự
- Tập trung vào giá trị cho developer
- Giữ nguyên thông tin quan trọng

Mô tả mới:`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      let enhanced = response.text().trim();

      // Clean up the response
      enhanced = enhanced.replace(/^(Mô tả mới:|Description:)/i, "").trim();

      if (enhanced.length > 300) {
        enhanced = enhanced.substring(0, 297) + "...";
      }

      return enhanced || originalDescription;
    } catch (error) {
      console.error("❌ Lỗi Gemini enhanceNewsDescription:", error);
      return originalDescription;
    }
  }

  async generateCodeExplanation(code, language) {
    if (!this.model) {
      return `Code snippet in ${language}`;
    }

    try {
      const prompt = `
Giải thích đoạn code ${language} sau một cách dễ hiểu cho lập trình viên:

\`\`\`${language}
${code}
\`\`\`

Yêu cầu:
- Giải thích bằng tiếng Việt
- Tập trung vào logic và cách hoạt động
- Đề xuất cải tiến nếu có
- Tối đa 400 ký tự

Giải thích:`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error("❌ Lỗi Gemini generateCodeExplanation:", error);
      return `Code snippet in ${language}`;
    }
  }

  // Fallback methods when Gemini is not available
  fallbackSummary(text, maxLength) {
    if (!text) return "";

    // Simple extractive summary - take first meaningful sentences
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 10);
    let summary = "";

    for (const sentence of sentences) {
      if ((summary + sentence).length < maxLength - 20) {
        summary += sentence.trim() + ". ";
      } else {
        break;
      }
    }

    return summary.trim() || text.substring(0, maxLength - 3) + "...";
  }

  fallbackTip(topic) {
    const fallbackTips = {
      javascript: {
        title: "🔥 JavaScript Performance Tip",
        content:
          "Sử dụng const/let thay vì var để tránh hoisting issues. Luôn validate inputs và handle errors properly.",
        difficulty: "Beginner",
        tags: ["javascript", "performance", "best-practices"],
      },
      python: {
        title: "🐍 Python Best Practice",
        content:
          "Sử dụng list comprehensions và f-strings để code ngắn gọn hơn. Luôn follow PEP 8 style guide.",
        difficulty: "Intermediate",
        tags: ["python", "best-practices", "clean-code"],
      },
      general: {
        title: "💡 General Programming Tip",
        content:
          "Code clean, test thường xuyên, và luôn document code của bạn. Refactor khi cần thiết.",
        difficulty: "General",
        tags: ["general", "best-practices", "clean-code"],
      },
    };

    return fallbackTips[topic.toLowerCase()] || fallbackTips["general"];
  }

  fallbackTrends() {
    return [
      {
        name: "Artificial Intelligence",
        category: "AI/ML",
        description: "AI đang thay đổi cách chúng ta lập trình",
        popularity_score: 95,
      },
      {
        name: "Cloud Computing",
        category: "Infrastructure",
        description: "Cloud-first development approach",
        popularity_score: 90,
      },
      {
        name: "Blockchain",
        category: "Distributed Systems",
        description: "Decentralized applications và smart contracts",
        popularity_score: 75,
      },
      {
        name: "Edge Computing",
        category: "Infrastructure",
        description: "Computing gần với end users",
        popularity_score: 70,
      },
      {
        name: "WebAssembly",
        category: "Web Technologies",
        description: "High-performance web applications",
        popularity_score: 65,
      },
    ];
  }

  detectLanguageFromTopic(topic) {
    const languageMap = {
      javascript: "JavaScript",
      js: "JavaScript",
      typescript: "TypeScript",
      ts: "TypeScript",
      python: "Python",
      java: "Java",
      csharp: "C#",
      "c#": "C#",
      go: "Go",
      rust: "Rust",
      php: "PHP",
      react: "JavaScript",
      vue: "JavaScript",
      angular: "TypeScript",
      node: "JavaScript",
      django: "Python",
      flask: "Python",
    };

    const lowerTopic = topic.toLowerCase();
    for (const [key, value] of Object.entries(languageMap)) {
      if (lowerTopic.includes(key)) {
        return value;
      }
    }

    return "General";
  }

  isAvailable() {
    return this.model !== null;
  }
}
