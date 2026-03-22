import React from 'react';
import '../styles/fonts.css';
import fontsData from '../fonts/fonts.json';

const TitleFont = ({ artistName, genre, selectedFont, color }) => {

  // Pick the font from JSON map
  const fontFamily = fontsData[genre]?.includes(selectedFont)
    ? selectedFont
    : fontsData[genre]?.[0] || 'sans-serif';

  return (
    <h1 style={{ fontFamily, color }}>
      {artistName}
    </h1>
  );
};

export default TitleFont;
