const partners = ["酷力搏creeper", "Yum!", "RICOH", "天职国际", "bakertilly", "ANKER", "佰格.com"];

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
