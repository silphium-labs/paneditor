import { freezeRecord } from '@bablr/agast-helpers/object';

export const __buildCall = (verb, ...args) => {
  while (args.length && args[args.length - 1] === undefined) {
    args.pop();
  }

  return freezeRecord({ verb, arguments: freezeRecord(args) });
};

export const getFs = () => __buildCall('getFs');
export const getCwd = () => __buildCall('getCwd');

export function* jsx() {
  let signals = Object.create(null);

  for (let i = 0; i < arguments.length; i++) {
    let arg = arguments[i];
    let newSignals = yield arg;
    if (newSignals) {
      for (let key in newSignals) {
        if (key in signals) throw new Error();
        signals[key] = newSignals[key];
      }
    }
  }

  return signals;
}
