---
"@team-antioch/sc2-asset-catalog": patch
---

Rendered sheets keep their dark tones: shadows no longer turn into black and coloured blotches. Run `setup-renderer` again to patch and rebuild the viewer you have; `render` then draws your doodads again by itself. `setup-renderer` also no longer asks for Xcode's Metal toolchain, which the viewer never needed.
