"use client";
import { useRouter } from "next/navigation";
import { IoMdArrowForward } from "react-icons/io";

interface BtnLinkProps {
  label: string;
  route: string;
  dark?: boolean;
}

const BtnLink = ({ label, route, dark = false }: BtnLinkProps) => {
  const router = useRouter();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    router.push(route);
  };

  return (
    <a
      className={`sm caps mono ${dark ? "link-dark" : "link-light"}`}
      href={route}
      onClick={handleClick}
      style={{
        color: dark ? "#fff" : "#000",
        textDecoration: "none",
        display: "inline-block"
      }}
    >
      <div
        className={`anime-link ${
          dark ? "anime-link-dark" : "anime-link-light"
        }`}
        style={{
          display: "flex",
          gap: "0.5rem",
          alignItems: "center",
          position: "relative",
          cursor: "pointer"
        }}
      >
        <div 
          className="anime-link-label"
          style={{
            position: "relative",
            zIndex: 2,
            pointerEvents: "none"
          }}
        >
          <p className="sm caps mono">
            <span>{label}</span>
          </p>
        </div>
        <div 
          className="anime-link-icon"
          style={{
            width: "4rem",
            height: "1.25rem",
            backgroundColor: dark ? "#fff" : "#ffc22a",
            borderRadius: "5rem",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1
          }}
        >
          <IoMdArrowForward color={dark ? "#000" : "#000"} />
        </div>
      </div>
    </a>
  );
};

export default BtnLink; 