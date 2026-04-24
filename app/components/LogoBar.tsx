const LogoBar = () => (
  <div
    style={{
      maxWidth: 1200,
      margin: "0 auto",
      padding: "0 40px 60px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 40,
    }}
  >
    <span style={{ fontSize: 14, color: "#999", fontWeight: 600 }}>VOLVO</span>
    <span style={{ fontSize: 14, color: "#e60012", fontWeight: 600 }}>Yum!</span>
    <span style={{ fontSize: 14, color: "#e60012", fontWeight: 600 }}>RICOH</span>
    <span style={{ fontSize: 14, color: "#333", fontWeight: 600, textAlign: "center" }}>
      天职国际
      <br />
      <small style={{ fontWeight: 400 }}>bakertilly</small>
    </span>
    <span style={{ fontSize: 14, color: "#00a4e4", fontWeight: 600 }}>ANKER</span>
    <span style={{ fontSize: 14, color: "#333", fontWeight: 600 }}>佰格.com</span>
  </div>
);

export default LogoBar;
