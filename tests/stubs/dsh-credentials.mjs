/** Test-only identity stub of the host credentialRef brand (real one brands a POSIX name). */
export const credentialRef = (name) => name;
export const credentialKey = (owner, id) => `${owner}/${id}`;
