const Testimonial = () => (
  <div
    className="dify-layout-frame testimonial-grid"
  >
    <div
      className="testimonial-image-cell dify-layout-cell"
      style={{
        background: "#050505",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <img
        src="/images/testimonial/will-frame.png"
        alt="我们定义帧像 WILL makes it happen"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center top",
          display: "block",
        }}
      />
    </div>

    <div
      className="testimonial-copy-cell dify-layout-cell"
      style={{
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
          我是一条纯纯的狗大便
        </div>
      </div>

      <div>
        <div
          style={{
            marginTop: 32,
            borderTop: "1px solid var(--grid-line)",
            paddingTop: 24,
          }}
        >
          <div
            style={{
              fontSize: 11,
              letterSpacing: 0,
              opacity: 0.6,
              marginBottom: 8,
            }}
          >
            酷力搏creeper
          </div>
          <div style={{ fontSize: 14, fontWeight: 500 }}>杨鼎</div>
          <div style={{ fontSize: 12, opacity: 0.6, marginTop: 4 }}>
            长沙项目总规划人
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
