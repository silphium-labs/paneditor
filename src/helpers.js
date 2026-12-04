import { freezeRecord } from '@bablr/agast-helpers/object';

export const __buildCall = (verb, ...args) => {
  while (args.length && args[args.length - 1] === undefined) {
    args.pop();
  }

  return freezeRecord({ verb, arguments: freezeRecord(args) });
};

export const getFs = () => __buildCall('getFs');
export const getCwd = () => __buildCall('getCwd');
