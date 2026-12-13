import wordmark from "@customer-wordmark";

// the shop's name in its own logo lettering, coloured like the text around it
export default function Wordmark({ name, className = "" }) {
  return (
    <span className={`wordmark ${className}`.trim()} style={{ "--mark": `url(${wordmark})` }}>
      <img src={wordmark} alt="" />
      <span className="visually-hidden">{name}</span>
    </span>
  );
}
