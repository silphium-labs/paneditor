import { streamParse } from 'bablr';

import { freezeRecord } from '@bablr/agast-helpers/object';

export function* __parseAs({ language, str, matcher = language.defaultMatcher }) {
  yield* streamParse(language, matcher, str);

  return freezeRecord({ success: true, data: undefined });
}

export default ({ language, matcher, str }) => {
  return () => {
    return __parseAs({ language, matcher, str });
  };
};
