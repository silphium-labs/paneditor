import { printString } from 'agast';
import './URL.css';
import PathSegment from './PathSegment.js';
import { getContext } from '../signal.js';
import { arrayValues } from '@bablr/stream-helpers';

export function* __URL({ activeApp, cwd }) {
  yield '<span { class: "url" }>';
  yield '<span { class: "segment os-segment" }>';
  yield '"far"';
  yield '</>';

  yield '<span { class: "segment app-segment" }>';
  if (activeApp()) {
    yield printString(activeApp().name);
  }

  for (let segment of arrayValues(cwd())) {
    yield* ['<(PathSegment)>', PathSegment(segment), '</>'];
  }

  yield '</>';
  yield '</>';
}

let URL = () => () => {
  let { activeApp, cwd } = getContext();

  return __URL({ activeApp, cwd });
};

export default URL;
