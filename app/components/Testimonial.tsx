const Testimonial = () => (
  <div
    style={{
      maxWidth: 1200,
      margin: "0 auto",
      display: "flex",
      minHeight: 360,
    }}
  >
    <div
      style={{
        flex: 1,
        background: "#f5f5f5",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ fontSize: 12, color: "#666", zIndex: 1 }}>
        [ 黑白图片 ]
      </div>
    </div>

    <div
      style={{
        flex: 1,
        background: "#0052d9",
        padding: "48px 40px",
        color: "#fff",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div>
        <div
          style={{
            fontSize: 32,
            opacity: 0.6,
            marginBottom: 20,
            fontFamily: "Georgia, serif",
          }}
        >
          "
        </div>
        <div
          style={{
            fontSize: 15,
            lineHeight: 1.75,
            opacity: 0.95,
          }}
        >
          我们处在 AI 革命的早期，其特点是模型和生态快速演进，因此我们更加需要可以快速验证想法的工具——对于全面拥抱 AI 的 Volvo Cars，这就是 Dify 的价值所在。
        </div>
      </div>

      <div>
        <div
          style={{
            marginTop: 32,
            borderTop: "1px solid rgba(255,255,255,0.2)",
            paddingTop: 24,
          }}
        >
          <div
            style={{
              fontSize: 11,
              letterSpacing: "0.25em",
              opacity: 0.6,
              marginBottom: 8,
            }}
          >
            VOLVO
          </div>
          <div style={{ fontSize: 14, fontWeight: 500 }}>王思群</div>
          <div style={{ fontSize: 12, opacity: 0.6, marginTop: 4 }}>
            亚太区AI与数据主管
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: 8,
            marginTop: 24,
            alignSelf: "flex-end",
          }}
        >
          <button
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              border: "1px solid rgba(255,255,255,0.3)",
              background: "transparent",
              color: "#fff",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ←
          </button>
          <button
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              border: "1px solid rgba(255,255,255,0.3)",
              background: "transparent",
              color: "#fff",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            →
          </button>
        </div>
      </div>
    </div>
  </div>
);

export default Testimonial;
