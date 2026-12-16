import { streamParse } from 'es0';

import { freezeRecord } from '@bablr/agast-helpers/object';
import { m } from '@bablr/helpers/grammar';

export function* __parse({ str }) {
  yield* streamParse(m`_: <^_Expression />`, str);

  return freezeRecord({ success: true, data: undefined });
}

export default (str) => {
  return () => {
    return __parse({ str });
  };
};
