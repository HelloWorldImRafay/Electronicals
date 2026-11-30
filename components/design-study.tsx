"use client";
import { useState } from "react";
export function DesignStudy({ laptop }: { laptop: boolean }) {
  const [rotation, set] = useState(-24);
  return (
    <details className="design-study">
      <summary>Explore the {laptop ? "notebook" : "phone"} shape in 3D</summary>
      <div className="studio-scene" aria-hidden="true">
        <div
          className={"hardware-model " + (laptop ? "notebook" : "handset")}
          style={{ transform: "rotateX(-9deg) rotateY(" + rotation + "deg)" }}
        >
          <div className="hardware-front" />
          <div className="hardware-back" />
          <div className="hardware-edge" />
          {laptop && <div className="hardware-base" />}
        </div>
      </div>
      <label>
        Rotate design study
        <input
          type="range"
          min="-180"
          max="180"
          value={rotation}
          onChange={(e) => set(Number(e.target.value))}
        />
      </label>
    </details>
  );
}
