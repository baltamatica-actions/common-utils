# Release Checklist

```bash
npm ci
npm run build
npm test
npm run lint
npm pack --dry-run
```

`common-utils` may be published to npm for external reuse, but public actions
bundle it into their `dist/index.js` files and do not require workflow users to
install it.

After changing argument mapping, platform detection, download, or process
execution behavior, rebuild every JavaScript action that bundles this package.
