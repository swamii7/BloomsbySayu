# BloomsbySayu source export

This branch contains two separate versions:

- Repository root: the current BloomsbySayu Replit app, exported as-is, including manually copied partial payment code.
- cashfree-package/: the original uploaded Cashfree sandbox implementation package, kept separate and NOT merged into the app.

The Cashfree integration is incomplete in the current app. This export does not certify that the uploaded package builds or works. No real Cashfree order, checkout, payment, or webhook tests were executed as part of this export. No deployment or payment activation was performed.

Credentials, environment files, private workspace instructions, dependencies, generated builds, and database records are excluded. The root lockfile describes the current app, not the separate package.

Do not use live payment keys. Review and test the integration independently before enabling checkout.
