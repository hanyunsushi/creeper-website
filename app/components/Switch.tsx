import React from "react";

interface SwitchProps {
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

const Switch: React.FC<SwitchProps> = ({ onClick }) => {
  return (
    <button
      type="button"
      aria-label="主菜单"
      onClick={onClick}
      style={{
        position: "relative",
        width: 36,
        height: 36,
        flex: "0 0 36px",
        borderRadius: "50%",
        border: "1px solid rgba(47, 111, 78, 0.18)",
        background: "var(--sage-primary)",
        boxShadow: "0 10px 30px rgba(23, 35, 27, 0.12)",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        padding: 0,
      }}
    >
      {[-5, 0, 5].map((offset) => (
        <span
          key={offset}
          aria-hidden="true"
          style={{
            position: "absolute",
            width: 18,
            height: 2,
            borderRadius: 4,
            background: "rgba(255, 255, 255, 0.96)",
            transform: `translateY(${offset}px)`,
          }}
        />
      ))}
    </button>
  );
};

export default Switch;
