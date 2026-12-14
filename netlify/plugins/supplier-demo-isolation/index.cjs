const { mkdtempSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");

module.exports = {
  onPreBuild({ netlifyConfig }) {
    if (process.env.CONTEXT !== "deploy-preview" || process.env.REVIEW_ID !== "44" ||
      process.env.DEPLOY_PRIME_URL !== "https://deploy-preview-44--appempreendajacomsoph.netlify.app") return;

    // This preview uses browser-local fixtures and needs no server functions.
    const empty = mkdtempSync(join(tmpdir(), "supplier-preview-functions-"));
    netlifyConfig.functions = { ...netlifyConfig.functions, directory: empty };
    netlifyConfig.build.functions = empty;
  },
};
