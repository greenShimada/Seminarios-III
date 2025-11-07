import React, { useState } from "react";
import colors from "../assets/colors";

const BotaoVerde = ({ onClick, children, className }) => {
  const [hover, setHover] = useState(false);

  return (
    <button
      onClick={onClick}
      className={className}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        backgroundColor: hover ? "#3e8e41" : colors.verde, 
        color: colors.branco,
        border: "none",
        padding: "0.5rem 1rem",
        borderRadius: "7px",
        cursor: "pointer",
        marginTop: "1rem",
        fontFamily: "fredoka",
        transition: "background-color 0.3s ease",
      }}
    >
      {children}
    </button>
  );
};

export default BotaoVerde;
