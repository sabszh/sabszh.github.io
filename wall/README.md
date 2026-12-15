# Living Scrap Wall

The redesign lives at `/wall/` on the local `preview/living-scrap-wall` branch. From the repository root, run `node wall/integrations/local-preview.mjs` and open [the local wall](http://127.0.0.1:8765/wall/). To include Spotify, run the preview with the environment file as described below. The wall itself uses static HTML, CSS and JavaScript modules and can be served from a GitHub Pages subdirectory.

The landscape opens on a hand-composed cluster that mixes research, the portrait, projects, music and invitations. Drag or swipe into the second cluster to find the drawer, guestbook, curiosity cabinet and other projects. On phones the same artefacts are arranged on a tall, narrower canvas. The text links in the header provide direct access to research, projects, the playground and the guestbook. Home resets the camera and Overview fits the full composition.

## Add or move an artefact

Edit [content.js](content.js). Each record has a stable URL-safe `id`, a visual `type`, a `title`, and separate `desktop` and `mobile` positions. Layout arrays contain `[x, y, width, height, rotation, layer, scale?]`. Add `description`, `body` paragraphs, `image`, `alt` and `links` as required by the type. Use the `project` tag to include a record in the project index. The photo and memory types also appear in the drawer. Increase the world bounds in `composition` when you add space beyond the current edge.

Use [Local studio](http://127.0.0.1:8765/wall/?edit) to select an artefact on the wall or from the dropdown and change its X/Y position, rotation, scale or layer. The layout under edit follows the active viewport. To preview newly added records, edit the content file and reload. Export the two layouts as JSON and copy the changed arrays back into `content.js`. [Palette and lettering preview](http://127.0.0.1:8765/wall/?palette) shows the visual controls by themselves. Public visitors do not load the editor module.

Direct links include `/wall/#research`, `/wall/#bigswitch`, `/wall/#syntag`, `/wall/#human-things`, `/wall/#dataswipe`, `/wall/#archive` and `/wall/#curiosity`. The current portfolio remains at the root and supplies the existing experience, education, project and writing pages. The wall uses the Aarhus University PhD affiliation from the brief and current site. Check the Gejst fellowship and other open-ended roles in the inherited CV before promoting the preview to the homepage.

## Photos and editorial review

The photo drawer starts with the published repository portrait. The BigSwitch artwork and project dossier illustrations also come from the repository. The album selection is a design choice drawn from the stated love of Hamilton.

The reference guided the dark navy backdrop, indigo posters, coral notes, and varied paper stocks. The built-in image generator produced the [weathered board](images/weathered-navy.webp) from a prompt for a straight-on matte navy surface with fine scuffs and muted upper-left light. A separate prompt for an empty grayscale sheet with subtle fibres and foxing produced the [paper texture](images/paper-fibres.webp). The [pressed sprig](images/pressed-sprig.webp) is a generated decorative asset from an earlier pass. The photo strip and halftone crop reuse the same published portrait. The ticket uses confirmed information about Hamilton, with no venue or date.

Opening a paper artefact lifts it from its position and rotation on the wall, then turns it 180 degrees to reveal the text on its reverse. The close button and Escape flip it back and return it to that position. The camera stays in place. With reduced motion enabled, the reader opens and closes immediately.

Get permission for identifiable people before adding a photo. Keep sensitive story drafts and original image files somewhere private until approved. `state: 'draft'` excludes a record from the wall and direct views, but a public static host still serves the underlying source. Only include publicly shareable material in this repository.

## Visitor contributions

The guestbook and curiosity cabinet save in local storage on the visitor’s browser. Local entries are visible to the person using that browser. The collaboration envelope uses the existing email address for ideas and unexpected questions.

For shared contributions, send submissions to a server-side endpoint with a bounded text payload and per-client rate limits. Store them with `pending` status and return a receipt. A private, authenticated review view can approve, reject or delete entries. Publish a read-only feed of approved entries, and place selected contributions on the wall by assigning explicit coordinates in the artefact collection. Keep private contact details out of the public record. Add server-verified spam protection before enabling public writes.

## Optional Spotify playback

1. Register `http://127.0.0.1:8888/callback` in the Spotify developer app. In the repository’s ignored `.env`, set `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET`.
2. Run `node --env-file=.env wall/integrations/spotify-authorize.mjs` and open [Connect Spotify](http://127.0.0.1:8888/connect). Add `--renew` to reconnect an existing account. The local radio needs `user-read-playback-state` and `user-read-recently-played`. The callback writes the refresh token to the ignored, owner-readable `.env.spotify` file.
3. Run `node --env-file=.env wall/integrations/local-preview.mjs` and open the [wall preview](http://127.0.0.1:8765/wall/). The local preview server serves public site assets and rejects requests for dotfiles.

The radio refreshes every 30 seconds while the page is visible. During active, non-private playback it shows “Currently listening to.” When playback stops, the local preview asks Spotify for its newest recently played track, including plays from while the wall was closed. History results are available only in the loopback preview and are cached briefly in memory. During an active Private Session, or when history is unavailable, the radio can show the last track it observed during public playback. The local preview keeps that one encrypted track record in the ignored `.env.spotify-last` file, with a 24-hour expiry. Hamilton is the fallback when no track is available. The hosted Worker continues to use only observed public playback. [Spotify Recently Played Tracks API](https://developer.spotify.com/personal/documentation/web-api/reference/get-recently-played)

For a hosted setup, [spotify-worker.mjs](integrations/spotify-worker.mjs) can run as a Cloudflare Worker. Store `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET` and `SPOTIFY_REFRESH_TOKEN` as Worker secrets. Set `SITE_ORIGIN` to the exact site origin. Confirm that the public integration is allowed for your Spotify app tier before setting `listeningEndpoint` in `content.js` to the hosted HTTPS `/now` URL. The [Spotify logo](images/spotify-wordmark-white.svg) comes from Spotify’s official [branding assets](https://developer.spotify.com/personal/documentation/design).
