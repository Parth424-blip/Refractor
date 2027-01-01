# Release checklist

Version 0.3.0 is a candidate, not yet published.

## Browser and behavior checks
- [ ] Brave and Chrome: Grid, compare Liquid glass and Frost only with blur 0, opacity 0, distortion 40.
- [ ] Safari and Firefox: test fallback; content remains sharp and clickable.
- [ ] On a phone-width viewport: change presets, adjust controls, and drag using the handle.
- [ ] Try a photo upload and then switch back to Photo, Grid or Spectrum.
- [ ] Copy JSX for each preset and after explicitly setting opacity to zero.
- [ ] Test navigation/menu child interactions and keyboard navigation.
- [ ] Test keyboard arrows on the drag handle and Center preview.
- [ ] Check contrast against dark and light backgrounds.
- [ ] Try multiple glass instances and resize the window; profile frame rate and CPU in browser DevTools.

## Packaging
- [ ] Choose original npm package name and check availability.
- [ ] Choose license/author details and add LICENSE.
- [ ] Add accurate README installation command using the selected npm name.
- [ ] Test built package in a separate React 18 and React 19 project.
- [ ] Run npm run check, npm test, npm run build, npm run build:playground and npm pack --dry-run.
- [ ] Push to GitHub and deploy playground.
- [ ] Remove private: true only after completing package checks and authorizing publish.
