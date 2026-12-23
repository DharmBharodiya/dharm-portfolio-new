/** A seedling on an 8 × 8 grid. Its colours come from the CSS around it. */
export default function SproutIcon() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 8 8"
      shapeRendering="crispEdges"
    >
      <path d="M3 4h1v4H3z" fill="var(--stem)" />
      <path
        d="M1 2h2v1H1zM2 3h2v1H2zM4 1h2v1H4zM4 2h1v2H4zM5 2h2v1H5z"
        fill="var(--leaf)"
      />
    </svg>
  );
}
