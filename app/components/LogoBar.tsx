const LogoBar = () => (
  <div
    className="dify-layout-frame logo-grid"
    style={{
      padding: 0,
      display: "grid",
      gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
      overflow: "hidden",
      opacity: 0.9,
      borderTop: "none",
    }}
  >
    <span className="dify-layout-cell" style={{ gridColumn: "1 / 3", fontSize: 14, color: "var(--sage-muted)", fontWeight: 600, padding: "22px 20px" }}>酷力搏creeper</span>
    <span className="dify-layout-cell" style={{ gridColumn: "3 / 5", fontSize: 14, color: "var(--sage-primary)", fontWeight: 600, padding: "22px 20px" }}>Yum!</span>
    <span className="dify-layout-cell" style={{ gridColumn: "5 / 7", fontSize: 14, color: "var(--sage-primary)", fontWeight: 600, padding: "22px 20px" }}>RICOH</span>
    <span className="dify-layout-cell" style={{ gridColumn: "7 / 9", fontSize: 14, color: "var(--sage-primary-deep)", fontWeight: 600, textAlign: "center", padding: "16px 20px" }}>
      天职国际
      <br />
      <small style={{ fontWeight: 400 }}>bakertilly</small>
    </span>
    <span className="dify-layout-cell" style={{ gridColumn: "9 / 11", fontSize: 14, color: "var(--sage-accent)", fontWeight: 600, padding: "22px 20px" }}>ANKER</span>
    <span className="dify-layout-cell" style={{ gridColumn: "11 / 13", fontSize: 14, color: "var(--sage-primary-deep)", fontWeight: 600, padding: "22px 20px" }}>佰格.com</span>
  </div>
);

export default LogoBar;
