# Baltamatica Actions Common Utilities

Shared TypeScript helpers used by the Baltamatica GitHub Actions.

This package centralizes platform detection, release manifest resolution,
archive download and checksum verification, CLI argument construction, command
execution, and license-token handling. The public actions bundle this package
into their `dist/index.js` artifacts, so workflow users do not install it
directly.

## Release Manifest Shape

```json
{
  "latest": "1.2.0",
  "versions": {
    "1.2.0": {
      "linux-x64": {
        "url": "https://downloads.example.com/baltamatica/1.2.0/linux-x64.tar.gz",
        "sha256": "..."
      }
    }
  }
}
```

Supported platform keys are `linux-x64`, `linux-arm64`, `macos-x64`,
`macos-arm64`, `windows-x64`, and `windows-arm64`.
