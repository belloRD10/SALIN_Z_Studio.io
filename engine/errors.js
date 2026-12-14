export class LanguageError extends Error {
  constructor(category, message, token = null) {
    super(message);
    this.name = "LanguageError";
    this.category = category;
    this.line = token?.line ?? 1;
    this.column = token?.column ?? 1;
  }
}
