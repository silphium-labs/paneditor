import { streamParse } from 'bablr';

import { freezeRecord } from '@bablr/agast-helpers/object';

function* parseAs(lang, str, matcher = lang.defaultMatcher) {
  yield* streamParse(lang, matcher, str);

  return freezeRecord({ success: true, data: undefined });
}

export default parseAs;
