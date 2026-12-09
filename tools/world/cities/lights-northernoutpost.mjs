// Night lights for the Northern Outpost, on top of the four torches at the
// gate and the keep door (northernoutpost.mjs): torches on the inside of
// the north wall, on the barracks and the storehouse, and on the keep. The
// south wall's outer face is left dark. No lamps: the yard is snow, and it
// has its campfire. See tools/world/lights.mjs.
//   node tools/world/city.mjs tools/world/cities/lights-northernoutpost.mjs <shortmap> <out dir>
import { lightsPlan } from '../lights.mjs';

export default lightsPlan({
  name: 'Northern Outpost lights',
  box: [1494, 57, 1524, 77],
  lamp: null,
  skip: [[1494, 77, 1524, 77]], // the south wall faces the open snow
});
