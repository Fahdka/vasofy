// Set TZ to Asia/Jakarta for consistent date tests across environments.
// Using globalSetup (not npm script env) for Windows compatibility.
module.exports = async function () {
  process.env.TZ = "Asia/Jakarta";
};
