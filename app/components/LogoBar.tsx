const partners = [
  "Cultural",
  "Tech",
  "Creative",
  "Co-brief",
  "Co-create",
  "Co-build",
  "Co-launch",
  "Co-grow",
  "WILL makes it happen",
];

const LogoBar = () => (
  <div className="dify-layout-frame logo-grid">
    <div className="logo-marquee-track">
      {[...partners, ...partners, ...partners].map((partner, index) => (
        <span key={`${partner}-${index}`} className="logo-marquee-item">
          {partner}
        </span>
      ))}
    </div>
  </div>
);

export default LogoBar;
