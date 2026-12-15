---
"@team-antioch/sc2-asset-catalog": minor
"@team-antioch/sc2-doodad-finder": minor
---

Link the gallery's pictures from sc2-mapping-reference's site, where they are now served from its media store, and list them from its media list.

- `CLIFF_GALLERY_URL`, `DOODAD_GALLERY_URL`, `EFFECT_GALLERY_URL`, `SET_GALLERY_URL` and `TEXTURE_GALLERY_URL` are now `https://screference.antioch.games/media/<folder>`, under the new `GALLERY_MEDIA_URL`. The old `raw.githubusercontent.com/.../main/public/<folder>` links will stop working when the pictures leave sc2-mapping-reference's repository, so versions before this one will lose their pictures then.
- `galleryFileNames` reads the media list at `GALLERY_MANIFEST_URL` (`.../media/manifest.json`) in one request, instead of GitHub's API with a `git clone` when it refused. There is no rate limit, no `GITHUB_TOKEN`, and no git needed. It throws when the list can't be read, rather than giving an empty gallery. The folders are now named as the list names them: `DOODAD_GALLERY_FOLDER` is `doodads/`, `CLIFF_GALLERY_FOLDER` is `cliffs/` and `TEXTURE_GALLERY_FOLDER` is `tilesets/`.
- Removed: `GALLERY_TREE_URL`, `GALLERY_GIT_URL`, `gitTreeFiles` and the `ListGitTree` type, the `listGitTree` and `env` options of `galleryFileNames`, `listGitTree` in `FetchOptions` and the extract options, and the Doodad Finder's `listGitTree` start option.
- The doodad search's sources take `galleryBase`, where a candidate's gallery picture is linked from (`DOODAD_GALLERY_URL` by default), as the other picture helpers take `base`.
- The gallery listing no longer takes the `_md` medium thumbnails for pictures.
