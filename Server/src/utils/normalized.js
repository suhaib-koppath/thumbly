const mongoose = require("mongoose");

function normalizeObjectIdArray(input) {
  const items = [];

  function collect(value) {
    if (!value) return;

    if (Array.isArray(value)) {
      value.forEach(collect);
      return;
    }

    if (typeof value === "string") {
      const trimmed = value.trim();
      if (!trimmed) return;

      if (trimmed.startsWith("[") || trimmed.startsWith('"')) {
        try {
          collect(JSON.parse(trimmed));
          return;
        } catch {
          // Fall through to treat as a single string/CSV
        }
      }

      if (trimmed.includes(",")) {
        trimmed.split(",").forEach((part) => collect(part.trim()));
        return;
      }

      items.push(trimmed);
    }
  }

  collect(input);

  return [...new Set(items)].filter((id) =>
    mongoose.Types.ObjectId.isValid(id)
  );
}

module.exports =normalizeObjectIdArray