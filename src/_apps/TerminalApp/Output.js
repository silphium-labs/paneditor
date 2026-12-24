import { isValidNode } from 'agast';

export function* __Output({ output }) {
  yield '<div { class: "output" }>';

  if (isValidNode(output())) {
    yield output();
  } else if (output()) {
    yield* output();
  }

  yield '</>';
}

let Output = ({ props }) => {
  return {
    [Symbol.iterator]() {
      return __Output(props);
    },
  };
};

export default Output;
