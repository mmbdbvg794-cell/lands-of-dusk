// Night lights for Ssarakh, the Mire City: torches on its stilt houses'
// wooden walls, braziers on the boardwalks (the plaza, the lanes and the
// harbour walk). See tools/world/lights.mjs.
//   node tools/world/city.mjs tools/world/cities/lights-ssarakh.mjs <shortmap> <out dir>
import { lightsPlan } from '../lights.mjs';

export default lightsPlan({
  name: 'Ssarakh lights',
  box: [1660, 914, 1734, 998],
  lamp: 'brazier',
  paved: [173], // the boardwalk
  clear: 1, // the boardwalks are narrow, with bog beside them
  maxLamps: 6,
});
