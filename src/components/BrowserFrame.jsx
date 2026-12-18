// A slim CSS browser window around a screenshot.
// `tone` becomes the letterbox colour behind the contained image.
export default function BrowserFrame({ tone, variant = "card", className = "", children }) {
  return (
    <span
      className={`shot-frame shot-frame--${variant}${className ? ` ${className}` : ""}`}
      style={tone ? { "--shot-bg": tone } : undefined}
    >
      <span className="shot-bar" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="shot-screen">{children}</span>
    </span>
  );
}
