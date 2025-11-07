import React from "react";
import colors from "../assets/colors";

const Subtitulo = ({ children, className }) => {
  return (
    <h1
      className={className}
      style={{
        textAlign: "center",
        color: colors.marrom,
        fontFamily: "Fredoka",
        fontSize: "1rem",
        margin: "1rem 0",
      }}
    >
      {children}
    </h1>
  );
};

export default Subtitulo;
