// SHA-256 hash of the admin password.
// Generate one with: node scripts/hash-password.mjs "your password"
// Leave this empty to keep the admin locked.
//
// Warning: this is a client-side gate on a static site. The hash ships in
// the public JavaScript bundle, so a short password can be cracked offline.
// Use a long passphrase and don't treat this as real access control.
export const PASSWORD_HASH = "a57976d3bd378da2ef50967c7f1c1942ace336edd6b9bab491549497826a37ea";
