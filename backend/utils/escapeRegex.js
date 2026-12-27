/**
 * Escapes regular expression metacharacters in untrusted user input
 * before using it inside MongoDB $regex or new RegExp(...).
 */
const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

module.exports = escapeRegex;
