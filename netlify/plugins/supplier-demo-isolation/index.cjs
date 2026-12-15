const { mkdtempSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");

module.exports = {
  onPreBuild({ netlifyConfig }) {
    const reviewId = process.env.REVIEW_ID;
    if (process.env.CONTEXT !== "deploy-preview" || !["44", "46", "47", "48", "49", "50", "51"].includes(reviewId) ||
      process.env.DEPLOY_PRIME_URL !== `https://deploy-preview-${reviewId}--appempreendajacomsoph.netlify.app`) return;

    // This preview uses browser-local fixtures and needs no server functions.
    const empty = mkdtempSync(join(tmpdir(), "supplier-preview-functions-"));
    netlifyConfig.functions = { ...netlifyConfig.functions, directory: empty };
    netlifyConfig.build.functions = empty;
  },
};
