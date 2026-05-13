"use client";

import { useHomepageContent } from "../lib/homepageContent";
import { IntroVideoPreview } from "./IntroAnimation";

const VideoScrollPlayer = () => {
  const homepageContent = useHomepageContent();
  const { video } = homepageContent;

  return (
    <section
      className="homepage-section dify-grid-surface"
      style={{
        width: "100%",
        position: "relative",
        color: "var(--sage-primary-deep)",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 0,
      }}
    >
      <div
        className="dify-layout-frame dify-media-frame"
      >
        <div className="dify-layout-cell media-top-cell" />
        <div className="dify-layout-cell media-player-cell">
          <div className="media-scale-target">
            {video.src ? (
              <video
                controls
                playsInline
                poster={video.poster || undefined}
                src={video.src}
                style={{
                  width: "100%",
                  aspectRatio: "16/9",
                  background: "var(--sage-primary)",
                  display: "block",
                  objectFit: "cover",
                }}
              />
            ) : (
              <IntroVideoPreview homepageContent={homepageContent} />
            )}
          </div>
        </div>
        <div className="dify-layout-cell media-bottom-cell" />
      </div>
    </section>
  );
};

export default VideoScrollPlayer;
