import { parseTag, printString } from 'agast';
import { get } from '@bablr/agast-helpers/path';
import { streamFromTree } from '@bablr/agast-helpers/stream';
import { CloseTag, OpenTag } from '@bablr/agast-helpers/symbols';
// import { fs } from '../filesystem.js';

import { freezeRecord } from '@bablr/agast-helpers/object';

function* open(args) {
  let { 0: file } = args;

  if (!file) {
    return freezeRecord({ success: false, data: freezeRecord({ reason: 'BAD_ARGS' }) });
  }

  let resolvedPath = cwd.concat([file]);

  let existing = get(resolvedPath, fs);

  if (!existing) {
    return freezeRecord({ success: false, data: freezeRecord({ reason: 'FILE_NOT_FOUND' }) });
  }

  return freezeRecord({ success: true, data: undefined });
}

export default open;
