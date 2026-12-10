
import "./gradient-button.css";

export default function GradientButton({
  children = "CONTINUE",
  onClick,
  disabled = false,
  className = "",
  type = "button",
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`gradient-button gradient-button-purple ${className}`}
    >
      <span className="gradient-button-content">
        {children}
      </span>
    </button>
  );
}
