const HEVC_SAMPLE_ENTRIES = /hvc1|hev1/;
const BOX_HEADER_SIZE = 16;

/**
 * Reads the movie header of an MP4 or MOV file, without loading the media data.
 * @param {File} file the file
 * @returns {Promise<string>} the header, one character per byte, or an empty string when there is none
 */
async function readMovieHeader(file) {
  let offset = 0;
  while (offset + BOX_HEADER_SIZE <= file.size) {
    const header = new DataView(await file.slice(offset, offset + BOX_HEADER_SIZE).arrayBuffer());
    const type = String.fromCharCode(...new Uint8Array(header.buffer, 4, 4));
    const shortSize = header.getUint32(0);
    const size = shortSize === 1 ? Number(header.getBigUint64(8)) : shortSize || file.size - offset;
    if (type === 'moov') {
      return new TextDecoder('latin1').decode(await file.slice(offset, offset + size).arrayBuffer());
    }
    if (size < 8) {
      return '';
    }
    offset += size;
  }
  return '';
}

/**
 * Tells whether a video is encoded in HEVC (H.265), which many browsers play without any picture.
 * @param {File} file the video
 * @returns {Promise<boolean>} true for an HEVC video
 */
export async function isHevcVideo(file) {
  return HEVC_SAMPLE_ENTRIES.test(await readMovieHeader(file));
}
