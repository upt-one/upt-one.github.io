import { unzipRaw } from 'unzipit';

// each feed file is a zip holding one json
export const unpack = async (bytes) => {
  const { entries } = await unzipRaw(bytes);
  return entries[0].json();
}
