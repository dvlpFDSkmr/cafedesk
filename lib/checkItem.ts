// Returns an error message, or "" if the values are fine.
// Used by POST, PUT and PATCH. A field that was not sent is skipped.

// validation handling function
export function checkItem(name: unknown, price: unknown, category: unknown, stock: unknown) {
  if (name !== undefined && (typeof name !== "string" || name.trim() === "")) {
    return "name must be non-empty text";
  }
  if (price !== undefined && (!Number.isInteger(price) || Number(price) <= 0)) {
    return "price must be a whole number above 0";
  }
  if (category !== undefined && !["drink", "snack", "dessert"].includes(String(category))) {
    return "category must be drink, snack or dessert";
  }
  if (stock !== undefined && (!Number.isInteger(stock) || Number(stock) < 0)) {
    return "stock must be a whole number, 0 or more";
  }

  // empty string returns falsy pointing no error
  return "";
}