import { isValidNode, parseTag, printString } from 'agast';
import { streamFromTree } from '@bablr/agast-helpers/stream';
import { CloseTag, OpenTag } from '@bablr/agast-helpers/symbols';

import { freezeRecord } from '@bablr/agast-helpers/object';
import { writeTag } from '@bablr/helpers/builders';

function* tree(stream) {
  let first = true;
  let depth = 0;
  for (let tag of isValidNode(stream) ? streamFromTree(stream) : stream) {
    if (!first) yield String.raw`<* '\n' />`;
    let tag_ = parseTag(tag);

    if (tag_.type === CloseTag) --depth;

    if (depth) {
      yield String.raw`<* ${printString('  '.repeat(depth))} />`;
    }

    yield* writeTag(tag);

    if (tag_.type === OpenTag && !tag_.value.isSelfClosing) ++depth;
    first = false;
  }

  return freezeRecord({ success: true, data: undefined });
}

export default tree;
