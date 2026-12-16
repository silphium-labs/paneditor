import { isValidNode, parseTag, printString } from 'agast';
import { streamFromTree } from '@bablr/agast-helpers/stream';

import { freezeRecord } from '@bablr/agast-helpers/object';
import { writePrettyCSTML } from '@bablr/helpers/builders';

export function* __tree({ stream }) {
  yield* writePrettyCSTML(stream);

  return freezeRecord({ success: true, data: undefined });
}

export default ({ stream }) => {
  return () => {
    return __tree({ stream });
  };
};
