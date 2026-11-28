// Convert display names into URL-safe identifiers for service and provider pages.
function slugify(value) { return String(value || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }
module.exports = { slugify }
