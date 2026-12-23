const FILTERS = {
  protanopia: "1 0 0 0 0  0.479 0.477 0.044 0 0  0.597 -0.689 1.091 0 0  0 0 0 1 0",
  deuteranopia: "1 0 0 0 0  0.163 0.725 0.112 0 0  0.455 -0.645 1.191 0 0  0 0 0 1 0",
  tritanopia: "0.741 -0.407 0.666 0 0  0.075 0.585 0.34 0 0  0 0 1 0 0  0 0 0 1 0",
};

export default function VisionFilters() {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" style={{ position: "absolute" }}>
      {Object.entries(FILTERS).map(([name, values]) => (
        <filter key={name} id={`soki-vision-${name}`}>
          <feColorMatrix type="matrix" values={values} />
        </filter>
      ))}
    </svg>
  );
}
