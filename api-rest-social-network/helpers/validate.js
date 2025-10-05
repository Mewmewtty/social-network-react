const validator = require("validator");

// Allow letters (incl. accents), spaces, hyphens and apostrophes for names
const NAME_REGEX = /^[\p{L}][\p{L}\s'-]{1,48}[\p{L}]$/u;
// Nick: letters, numbers, underscore, dot, hyphen; 3–50 chars
const NICK_REGEX = /^[a-zA-Z0-9._-]{3,50}$/;

const toStr = (v) => (v ?? "").toString().trim();

const validate = (raw) => {
  // Normalize first
  const params = {
    name: toStr(raw.name),
    surname: toStr(raw.surname),
    nick: toStr(raw.nick),
    email: toStr(raw.email).toLowerCase(),
    password: toStr(raw.password),
    bio: toStr(raw.bio),
  };

  const errors = [];

  // Name
  if (!params.name || !validator.isLength(params.name, { min: 3, max: 50 }) || !NAME_REGEX.test(params.name)) {
    errors.push("Invalid name");
  }

  // Surname
  if (!params.surname || !validator.isLength(params.surname, { min: 3, max: 50 }) || !NAME_REGEX.test(params.surname)) {
    errors.push("Invalid surname");
  }

  // Nick
  if (!params.nick || !validator.isLength(params.nick, { min: 3, max: 50 }) || !NICK_REGEX.test(params.nick)) {
    errors.push("Invalid nick");
  }

  // Email
  if (!params.email || !validator.isEmail(params.email)) {
    errors.push("Invalid email");
  }

  // Password 
  if (!params.password || !validator.isLength(params.password, { min: 6, max: 100 })) {
    errors.push("Invalid password");
  }

  // Bio (optional, but limited if present)
  if (params.bio && !validator.isLength(params.bio, { min: 1, max: 255 })) {
    errors.push("Bio is too long (max 255)");
  }

  if (errors.length) {
    const err = new Error("Validation failed");
    err.details = errors;
    throw err;
  }

  // Sanitize (basic) 
  const sanitized = {
    name: validator.escape(params.name),
    surname: validator.escape(params.surname),
    nick: params.nick, // nick is already restricted by regex
    email: params.email,
    password: params.password,
    bio: params.bio ? validator.escape(params.bio) : undefined,
  };

  return sanitized;
};

module.exports = validate;