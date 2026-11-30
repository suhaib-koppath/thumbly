
/**
 * Normalize string, array of strings, or array of populated objects ({ name } / { title })
 * into a clean array of display labels.
 */
function normalizeList(value) {
  if (!value) return [];
  const arr = Array.isArray(value) ? value : [value];
  return arr
    .map((item) => {
      if (typeof item === "string") return item.trim();
      if (item && typeof item === "object") {
        return (item.title || item.place || "").trim();
      }
      return "";
    })
    .filter(Boolean);
}

export default normalizeList