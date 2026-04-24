"use client";

const HeroSection = () => (
  <section style={{ maxWidth: 1200, margin: "0 auto", padding: "80px 40px 60px" }}>
    <div
      style={{
        display: "inline-block",
        background: "#f0f4ff",
        color: "#0052d9",
        fontSize: 13,
        padding: "6px 12px",
        borderRadius: 4,
        marginBottom: 24,
        cursor: "pointer",
      }}
    >
      v1.9.2 发布 双向集成: 连接外部 MCP Server ↗
    </div>

    <h1
      style={{
        fontSize: "clamp(36px, 5vw, 56px)",
        fontWeight: 700,
        color: "#000",
        lineHeight: 1.2,
        letterSpacing: -0.02,
        marginBottom: 24,
      }}
    >
      打造生产级 Agentic
      <br />
      <span style={{ color: "#0052d9" }}>工作流</span>
    </h1>

    <div
      style={{
        fontSize: 14,
        color: "#666",
        marginBottom: 8,
        display: "flex",
        alignItems: "center",
        gap: 6,
      }}
    >
      <span style={{ color: "#0052d9" }}>●</span> 139.0k stars on{" "}
      <a
        href="https://github.com/langgenius/dify"
        style={{ color: "#0052d9", textDecoration: "none" }}
      >
        GitHub
      </a>
    </div>

    <p
      style={{
        fontSize: 15,
        color: "#666",
        lineHeight: 1.7,
        maxWidth: 800,
        marginBottom: 32,
      }}
    >
      从今天起，轻松构建并部署生产级 Agentic AI 解决方案。Dify 提供 Agentic 工作流、RAG Pipeline、丰富的集成及可观测性等一站式能力，让 AI 触手可及。
    </p>

    <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
      <button
        style={{
          background: "#0052d9",
          color: "#fff",
          border: "none",
          padding: "12px 28px",
          fontSize: 14,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        立即开始 →
      </button>
      <button
        style={{
          background: "none",
          border: "none",
          color: "#0052d9",
          fontSize: 14,
          cursor: "pointer",
          fontWeight: 500,
        }}
      >
        客服热线
      </button>
    </div>
  </section>
);

export default HeroSection;
