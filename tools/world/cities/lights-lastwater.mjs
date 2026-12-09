// Night lights for Last Water: torches on the inside of the north wall and
// on the Wellkeeper's house, braziers along the earth street. The south
// wall's outer face is left dark (the deep sand keeps its night). See
// tools/world/lights.mjs.
//   node tools/world/city.mjs tools/world/cities/lights-lastwater.mjs <shortmap> <out dir>
import { lightsPlan } from '../lights.mjs';

export default lightsPlan({
  name: 'Last Water lights',
  box: [770, 1513, 800, 1540],
  lamp: 'brazier',
  paved: [40], // the packed-earth street
  clear: 1,
  maxLamps: 4,
  skip: [[770, 1540, 800, 1540]], // the south wall faces the open desert
});
