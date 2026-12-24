import { freezeRecord, isFunction } from '@bablr/agast-helpers/object';
import { writeJSExpressionDeep } from '@bablr/helpers/builders';
import { buildOpen, OpenTag, parseFlags, parseTag, printOpen, ReferenceTag } from 'agast';
import classNames from 'classnames';

function* __Code({ data }) {
  yield '<span>';
  if (isFunction(data)) {
    yield "<* '[function Function]' />";
  } else {
    let ref;
    for (let tag of writeJSExpressionDeep(data)) {
      let tag_ = parseTag(tag);
      if (tag_.type === ReferenceTag) {
        ref = tag_;
      } else if (tag_.type === OpenTag) {
        let { literalValue } = tag_.value;

        let names = classNames({
          escape: ref?.value.type === '@',
          token: tag_.value.isToken,
          trivia: ref?.value.type === '#',
          intrinsic: ref?.value.flags.intrinsic || false,
        });

        yield printOpen(
          buildOpen(
            parseFlags(literalValue ? '*' : ''),
            null,
            'node',
            literalValue,
            freezeRecord({ name: tag_.value.name?.description, class: names }),
          ),
          { porcelain: true },
        );

        ref = null;
      } else {
        yield tag;
      }
    }
  }
  yield '</>';
}

let Code = ({ props }) => {
  return {
    [Symbol.iterator]() {
      return __Code(props);
    },
  };
};

export default Code;
