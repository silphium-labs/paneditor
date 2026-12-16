import { freezeRecord } from '@bablr/agast-helpers/object';

export function* __false({ reason }) {
  return freezeRecord({ success: false, data: reason ? freezeRecord({ reason }) : undefined });
}

export default ({ reason }) => {
  return () => {
    return __false({ reason });
  };
};
