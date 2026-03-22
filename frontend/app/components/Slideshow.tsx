"use client";

import React, { useState, useEffect } from "react";

interface SlideshowProps {
  slides: string[];
  className?: string;
  interval?: number;
}

const Slideshow: React.FC<SlideshowProps> = ({
  slides,
  className = "w-full h-full relative rounded-xl overflow-hidden",
  interval = 4000,
}) => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, interval);
    return () => clearInterval(id);
  }, [slides.length, interval]);

  if (!slides || slides.length === 0) return null;

  return (
    <div className={className}>
      {slides.map((src, index) => (
        <img
          key={index}
          src={src}
          alt={`Slide ${index}`}
          className={`
            absolute inset-0 w-full h-full object-cover 
            transition-opacity ease-in-out duration-1000 
            transform transition-transform duration-[1500ms] 
            ${index === current ? "opacity-100 scale-105" : "opacity-0 scale-100"}
          `}
        />
      ))}
    </div>
  );
};

export default Slideshow;
