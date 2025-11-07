import React from "react";
import colors from "../assets/colors";

const BotaoBege = ({ onClick, children, className }) => {
  return (
    <button
      onClick={onClick}
      className={`botaoBege ${className || ""}`}
    >
      {children}
    </button>
  );
};

export default BotaoBege;
