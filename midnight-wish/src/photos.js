import { config } from './config'

// Any image you drop into src/photos/ appears automatically, sorted by filename.
// Until then, the placeholders are shown.
const sorted = (files) =>
  Object.keys(files)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((key) => files[key])

const own = sorted(
  import.meta.glob('./photos/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', {
    eager: true,
    query: '?url',
    import: 'default',
  }),
)
const placeholders = sorted(
  import.meta.glob('./placeholders/*.svg', { eager: true, query: '?url', import: 'default' }),
)

export const photos = (own.length ? own : placeholders).map((src, i) => ({
  src,
  caption: config.memories.captions[i] ?? '',
}))
