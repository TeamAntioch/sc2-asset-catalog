// Where the sc2-mapping-reference site serves its gallery's media (pictures, clips, maps), from its
// Blob store: a folder each, as its media list names them. The *_GALLERY_URLs are its folders, and
// the extractors list the gallery from GALLERY_MANIFEST_URL.

/** The site's media, a folder each (doodads, cliffs, tilesets, sets, effects, ...). */
export const GALLERY_MEDIA_URL = "https://screference.antioch.games/media";

/** The list of the gallery's media: `{ "files": { "<folder>/<file>": [size, hash], ... } }`. */
export const GALLERY_MANIFEST_URL = `${GALLERY_MEDIA_URL}/manifest.json`;
