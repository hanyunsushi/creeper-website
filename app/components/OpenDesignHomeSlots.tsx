"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import OpenDesignVideoShowcase from "./OpenDesignVideoShowcase";
import WhoWeAre from "./WhoWeAre";

export default function OpenDesignHomeSlots() {
  const [slots, setSlots] = useState<{
    video: HTMLElement | null;
    whoweare: HTMLElement | null;
  }>({ video: null, whoweare: null });

  useEffect(() => {
    const updateSlots = () => {
      setSlots({
        video: document.querySelector<HTMLElement>('[data-od-react-slot="video"]'),
        whoweare: document.querySelector<HTMLElement>('[data-od-react-slot="whoweare"]'),
      });
    };

    updateSlots();
    window.addEventListener("page-component-ready", updateSlots);
    return () => window.removeEventListener("page-component-ready", updateSlots);
  }, []);

  return (
    <>
      {slots.video ? createPortal(<OpenDesignVideoShowcase />, slots.video) : null}
      {slots.whoweare ? createPortal(<WhoWeAre />, slots.whoweare) : null}
    </>
  );
}
