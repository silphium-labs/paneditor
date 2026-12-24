import { printString } from 'agast';

export function* __PathSegment({ cwd }) {
  yield '<span { class: "segment path-segment" }>';
  yield '"far"';
  yield '</>';
}

let PathSegment = ({ cwd }) => {
  return {
    [Symbol.iterator]() {
      return __PathSegment({ cwd });
    },
  };
};

export default PathSegment;
