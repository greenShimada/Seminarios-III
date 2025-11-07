import React from "react";
import colors from "../assets/colors";

const TituloGrande = ({ children, className }) => {
  return (
    <h1
      className={className}
      style={{
        textAlign: "center",
        color: colors.marrom,
        fontFamily: "Fredoka One",
        fontSize: "3rem",
        margin: "1rem 0",
      }}
    >
      {children}
    </h1>
  );
};

export default TituloGrande;
