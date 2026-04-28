"use client";

const socials = ["Bilibili", "Weibo", "Tiktok", "Instagram", "WeChat"];

const StudioFooter = () => {
  return (
    <footer className="footer dify-blue-grid-surface">
      <div className="dify-layout-frame footer-frame">
        <div className="footer-brand dify-layout-cell">
          <p className="sm caps">Developed by Hinaw</p>
        </div>
        <div className="footer-socials-cell dify-layout-cell">
          <p className="sm caps footer-muted">( Socials )</p>
          <div className="footer-social-list">
            {socials.map((social) => (
              <a key={social} href="#" onClick={(event) => event.preventDefault()}>
                {social}
              </a>
            ))}
          </div>
        </div>
        <div className="footer-copy-cell dify-layout-cell">
          <p className="sm caps">&copy; 2026</p>
        </div>
      </div>
    </footer>
  );
};

export default StudioFooter;
