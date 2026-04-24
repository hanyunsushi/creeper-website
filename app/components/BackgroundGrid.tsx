const BackgroundGrid = () => (
  <svg
    style={{
      position: "fixed",
      top: 0,
      left: 0,
      width: "100vw",
      height: "100vh",
      pointerEvents: "none",
      zIndex: 0,
      opacity: 0.035,
    }}
  >
    <line x1="25%" y1="0" x2="25%" y2="100%" stroke="#000" strokeWidth={1} />
    <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#000" strokeWidth={1} />
    <line x1="75%" y1="0" x2="75%" y2="100%" stroke="#000" strokeWidth={1} />
    <line x1="0" y1="25%" x2="100%" y2="25%" stroke="#000" strokeWidth={1} />
    <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#000" strokeWidth={1} />
    <line x1="0" y1="75%" x2="100%" y2="75%" stroke="#000" strokeWidth={1} />
  </svg>
);

export default BackgroundGrid;
