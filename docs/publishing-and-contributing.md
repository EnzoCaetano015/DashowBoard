# Publishing and contributing

[← Back to README](../README.md)

## Landing page

The landing page lives in [`site/index.html`](../site/index.html), with styles, interactions, and assets alongside it. It is a static site with no installation or build step. Serve the `site` directory with a local HTTP server to review it in a browser.

The [`pages.yml`](../.github/workflows/pages.yml) workflow deploys only `site/` to GitHub Pages when that directory or the workflow changes on `main`. You can also run it manually from Actions.

Published page: <https://enzocaetano015.github.io/DashowBoard/>

### Deployment timeouts

The Pages job allows 30 minutes, with a 20-minute deployment timeout. Time spent in the GitHub Pages queue counts toward the deployment timeout. If artifact upload succeeds but deployment remains in `deployment_queued` or `updating_pages`, inspect the run logs and GitHub's service status before changing the site files. Start a new workflow run after the updated workflow reaches `main`; rerunning an older run uses its original commit and time limits.

The page links to GitHub's latest release for downloads. Its workspace preview is illustrative data, not a live account or uptime claim. Branding and glass materials follow the desktop app, including light and dark themes.

## Continuous integration

[`ci.yml`](../.github/workflows/ci.yml) validates pull requests and `main` changes on Windows. It runs frontend tests and builds, plus Rust formatting, checks, and tests.

## Releases

The manually dispatched [`release.yml`](../.github/workflows/release.yml) workflow builds Windows installers and publishes a GitHub Release. It must run from `main` with successful CI for the commit and takes:

- A version in `vMAJOR.MINOR.PATCH` format.
- An introduction for the release notes.

To build an installer locally:

```bash
pnpm tauri build
```

### Signed in-app updates

The download icon in the desktop header checks the stable release at startup,
hourly, and when requested. When an update is available, it shows the version,
publication date (when provided), and release notes. Installation only starts after
confirmation. The updater verifies the package signature before installing and
restarting the app. Web previews display an informational message instead.

Before the first release with this feature, configure these repository Actions secrets:

- `TAURI_SIGNING_PRIVATE_KEY`: the full private signing key matching the public key in
  `src-tauri/tauri.conf.json`. The initial key was generated locally at
  `%USERPROFILE%\.tauri\DashowBoard.key`; upload it through GitHub's secret settings
  or `gh secret set TAURI_SIGNING_PRIVATE_KEY < path/to/DashowBoard.key` from a shell
  that supports input redirection. Never commit it or paste it into a PR.
- `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`: only needed if the private key is encrypted.

Keep a secure backup of the private key. Future releases must use the same key so
installed clients can verify updates. To replace it before distributing the first
updater-enabled release, generate a pair with `pnpm tauri signer generate`, update
the public key in the Tauri config, and upload the matching private key as the secret.

The release workflow generates signed updater artifacts and publishes `latest.json`
alongside the Windows installers. It fails explicitly if the signing secret is missing.
The base configuration keeps updater artifact generation off for ordinary local builds;
the release override enables it. No additional HTTP plugin domains are required:
the updater uses its native client and the configured HTTPS endpoint.

Existing versions without the updater need one manual installation of the first
updater-enabled release. After that, future signed releases can be installed in-app.
Until a release publishes `latest.json`, update checks display a retryable error.

## Contributing

1. Fork and clone the repository.
2. Create a focused branch.
3. Install dependencies and validate your changes.
4. Explain the resulting behavior clearly.
5. Include screenshots or video for visual changes.
6. Open a pull request.

Read [`AGENTS.md`](../AGENTS.md) for project architecture and implementation rules. User-facing copy, accessibility labels, errors, and public documentation should be written in English.

When adding a provider, verify its official API contract, define typed requests and responses, keep integration calls behind their existing boundary, expose queries through the domain controller, and implement native credential handling where needed. Allow only required network endpoints, preserve independent failures, and normalize errors.

## Future work

- Expand integration coverage and incident/availability views.
- Improve local notifications and automated test coverage.
- Prepare installers for additional platforms.
