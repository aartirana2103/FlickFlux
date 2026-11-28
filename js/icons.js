const SVG_NS = "http://www.w3.org/2000/svg";

// Builds an <svg> that points at a symbol in the sprite at the top of index.html.
export function createIcon(name) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");

  const use = document.createElementNS(SVG_NS, "use");
  use.setAttribute("href", `#icon-${name}`);

  svg.appendChild(use);
  return svg;
}

// Star icon + value. The word "Rating" is read by screen readers but not shown.
export function renderRating(element, value, label = "Rating ") {
  const hiddenLabel = document.createElement("span");
  hiddenLabel.className = "sr-only";
  hiddenLabel.textContent = label;

  element.classList.add("has-icon");
  element.replaceChildren(createIcon("star"), hiddenLabel, value);
}
