"use client";

import { useHomepageContent } from "../lib/homepageContent";

const VideoScrollPlayer = () => {
  const { video } = useHomepageContent();

  return (
    <section
      className="homepage-section dify-grid-surface"
      style={{
        width: "100%",
        position: "relative",
        color: "#000",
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
          {video.src ? (
            <video
              controls
              playsInline
              poster={video.poster || undefined}
              src={video.src}
              style={{
                width: "100%",
                aspectRatio: "16/9",
                background: "#000",
                display: "block",
                objectFit: "cover",
              }}
            />
          ) : (
            <div
              style={{
                width: "100%",
                aspectRatio: "16/9",
                background: "#000",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#888",
                fontSize: 14,
                borderRadius: 0,
              }}
            >
              {video.label}
            </div>
          )}
        </div>
        <div className="dify-layout-cell media-bottom-cell" />
      </div>
    </section>
  );
};

export default VideoScrollPlayer;
