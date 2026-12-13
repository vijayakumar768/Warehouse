# Warehouse Simulator 3D

A touch-first 3D warehouse forklift simulator built with Three.js + Vite. It runs in a mobile browser and can be packaged as an Android app with Capacitor.

## Included gameplay
- 3D warehouse, storage racks, loading docks, pallets, dispatch bay and forklift
- Touch joystick driving with steering, acceleration and reverse
- Fork lift action, pallet pickup/drop workflow, delivery objective and reward
- Follow and cab camera modes, speed/load/cash/stock HUD
- Local device save for cash and completed deliveries
- Responsive landscape-first touch UI

## Run locally
Install Node.js 18+ then:
```bash
npm install
npm run dev
```
Open the local URL in your browser. For a production build:
```bash
npm run build
npm run preview
```

## Build Android APK
Install Android Studio and the Android SDK, then:
```bash
npm install
npx cap add android
npm run build
npx cap sync android
npx cap open android
```
In Android Studio choose **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
For later web changes run `npm run build && npx cap sync android` again.

## Publish on GitHub Pages
The project uses Vite. In GitHub, enable Pages using GitHub Actions or deploy the `dist` folder. If deploying to a project path such as `/Warehouse/`, set `base: '/Warehouse/'` in `vite.config.js` before building. A starter config is included.

## Controls
- Left touch joystick: drive forward/reverse and steer
- LIFT: raise the forks
- PICK / DROP: pick up the highlighted pallet or unload in the green dispatch bay
- BRAKE: stop
- CAMERA: toggle follow/cab view

## Notes
Three.js is loaded as an npm dependency for Android builds. The browser preview uses the import map CDN, so it can start without a bundler; Vite bundles the local Three.js package for the Android production build.
