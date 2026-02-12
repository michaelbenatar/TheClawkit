# QuickClaw Build Checklist

## Pre-Build

- [ ] All dependencies installed: `npm install`
- [ ] Icons generated: `node scripts/generate-icons.js`
- [ ] Code tested in dev mode: `npm start`
- [ ] Version updated in `package.json`
- [ ] README.md updated
- [ ] CHANGELOG.md updated (if exists)

## Testing Matrix

### macOS
- [ ] App launches without errors
- [ ] System tray icon appears
- [ ] Ollama manager works
  - [ ] Can start/stop Ollama
  - [ ] Can download models
  - [ ] Models list displays
- [ ] OpenClaw manager works
  - [ ] Can start/stop agent
  - [ ] Config reads/writes
- [ ] Dashboard UI
  - [ ] All views render
  - [ ] Navigation works
  - [ ] QR codes generate
  - [ ] Buttons functional
- [ ] Window management
  - [ ] Hide/show from tray
  - [ ] Close minimizes to tray
  - [ ] Quit from tray closes app

### Windows
- [ ] App launches without errors
- [ ] System tray icon appears
- [ ] Ollama manager works
- [ ] OpenClaw manager works
- [ ] Dashboard UI works
- [ ] Window management works

### Linux
- [ ] App launches without errors
- [ ] System tray icon appears
- [ ] Ollama manager works
- [ ] OpenClaw manager works
- [ ] Dashboard UI works
- [ ] Window management works

## Build Process

### macOS (.dmg)
```bash
npm run build:mac
```
- [ ] Build completes without errors
- [ ] DMG file created in `dist/`
- [ ] DMG opens and shows drag-to-Applications
- [ ] App installs correctly
- [ ] Installed app runs
- [ ] Code signing valid (if signed)

### Windows (.exe)
```bash
npm run build:win
```
- [ ] Build completes without errors
- [ ] Setup.exe created in `dist/`
- [ ] Installer runs
- [ ] App installs to Program Files
- [ ] Start menu shortcut created
- [ ] Desktop shortcut created (if enabled)
- [ ] Installed app runs
- [ ] Code signing valid (if signed)

### Linux (.AppImage)
```bash
npm run build:linux
```
- [ ] Build completes without errors
- [ ] AppImage file created in `dist/`
- [ ] AppImage is executable: `chmod +x *.AppImage`
- [ ] App runs from AppImage
- [ ] System integration works

## Post-Build

- [ ] Test installation on clean machine
- [ ] Verify file sizes are reasonable
  - macOS: ~100-200MB
  - Windows: ~100-200MB
  - Linux: ~100-200MB
- [ ] Check auto-updater configuration (if enabled)
- [ ] Upload builds to release server
- [ ] Create GitHub release
- [ ] Update download links in README
- [ ] Announce release

## Distribution

### GitHub Releases
- [ ] Create new release tag (e.g., v1.0.0)
- [ ] Upload platform binaries:
  - [ ] `QuickClaw-1.0.0.dmg` (macOS)
  - [ ] `QuickClaw-Setup-1.0.0.exe` (Windows)
  - [ ] `QuickClaw-1.0.0.AppImage` (Linux)
- [ ] Add release notes
- [ ] Mark as latest release

### Website
- [ ] Update download page
- [ ] Update version number
- [ ] Update screenshots (if changed)

### Social Media
- [ ] Tweet about release
- [ ] Post in Discord
- [ ] Update Reddit post

## Known Issues

Document any known issues for this release:

- [ ] List issue 1
- [ ] List issue 2
- [ ] List workarounds

## Rollback Plan

If release has critical bugs:

1. Mark release as pre-release on GitHub
2. Revert download links to previous version
3. Post announcement about issue
4. Fix bugs and prepare hotfix release

## Version History

| Version | Date | macOS | Windows | Linux | Notes |
|---------|------|-------|---------|-------|-------|
| 1.0.0   | TBD  | ✅     | ✅       | ✅     | Initial release |

## Signing Certificates

### macOS
- [ ] Developer ID Application certificate installed
- [ ] App notarized with Apple
- [ ] Stapled to DMG

### Windows
- [ ] Code signing certificate installed
- [ ] EV certificate (if available)
- [ ] Timestamp server configured

## Auto-Update

If using electron-updater:

- [ ] Update server configured
- [ ] latest.yml/latest-mac.yml generated
- [ ] Files uploaded to update server
- [ ] Update URL configured in app
- [ ] Test update flow

## Support

Prepare support resources:

- [ ] FAQ page updated
- [ ] Installation guide ready
- [ ] Troubleshooting guide ready
- [ ] Support email/Discord ready

---

**Current Version**: 1.0.0  
**Build Date**: TBD  
**Builder**: [Your Name]
