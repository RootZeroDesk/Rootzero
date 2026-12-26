export default function Arrow({ down = false }) {
  return (
    <svg
      aria-hidden="true"
      className="link-icon"
      viewBox="0 0 16 16"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={down ? "M8 2v12m-5-5 5 5 5-5" : "M3 13 13 3M4 3h9v9"} />
    </svg>
  );
}
