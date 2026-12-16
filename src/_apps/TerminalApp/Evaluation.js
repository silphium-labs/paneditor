import { evaluate, parse } from 'es0';
import ls from './builtins/ls.js';
import parse_ from './builtins/parse.js';
import parseAs from './builtins/parse-as.js';
import rm from './builtins/rm.js';
import rmdir from './builtins/rmdir.js';
import false_ from './builtins/false.js';
import tree from './builtins/tree.js';

import json from '@bablr/language-en-json';
import cstml from '@bablr/language-en-cstml';

import classnames from 'classnames';
import { buildOpen, OpenTag, parseTag, printTag, printOpen, printString } from 'agast';
import Command from './Command.js';
import Output from './Output.js';
import { send, signal } from '../../components/signal.js';
import { arrayValues, freezeRecord, isDeepRecord, isString } from '@bablr/agast-helpers/object';
import { buildFlags, getRoot } from '@bablr/agast-helpers/path';
import { m } from '@bablr/helpers/grammar';
import { getCwd } from '../../helpers.js';
import { evaluateReturn } from '@bablr/stream-helpers';
import Code from '../../components/Code/Code.js';

let builtins = Object.assign(Object.create(null), {
  *cd(target) {
    let cwd = yield getCwd();
    let nwd = [...arrayValues(cwd())];

    if (target === '..') {
      nwd.pop();
    } else {
      nwd.push(target);
    }
    send(cwd, freezeRecord(nwd));
  },

  ls(...args) {
    let argsIdx = 0;

    let dir;
    let arg = args[argsIdx];
    let flagsStr = '';
    while (arg?.[0] === '-') {
      flagsStr += arg[1];
      arg = args[++argsIdx];
    }
    dir = arg;
    let flags = freezeRecord({ all: flagsStr.includes('a') });

    return ls({ dir, flags });
  },

  parse: parse_,
  parseAs,
  json,
  cstml,
  rm,
  rmdir,
  false: false_,
  tree,
});

export function* __Evaluation({ command, output, returnValue, prevNode }) {
  // if (prevNode) {
  //   debugger;
  //   yield prevNode;
  // }

  yield '<div { class: "evaluation" }>';
  yield '<div { class: "input" }>';
  yield '<span { class: "prompt" }>';
  yield '"> "';
  yield '</>';
  yield '<(Command)>';
  yield Command({ command });
  yield '</>';
  // if (!output() && !returnValue()) {
  //   yield '<span { class: "cursor" } />';
  // }
  yield '</>';

  if (output()) {
    yield '<(Output)>';
    yield Output({ output });
    yield '</>';
  } else {
    yield 'output:';
    yield '<div { class: "output" } />';
  }

  yield `<div { class: ${printString(
    classnames({
      return: true,
      running: !!output(),
      done: !!returnValue(),
      failed: returnValue() && !returnValue().success,
    }),
  )} }>`;

  yield '<span { class: "status" } />';
  yield '<span { class: "message" } />';
  if (returnValue()?.data) {
    let data = returnValue()?.success ? returnValue().data : returnValue().data.reason;
    if (data !== undefined) {
      yield '<(Code)>';
      yield Code({ data });
      yield '</>';
    }
  }
  yield '</>';
  yield '</>';
}

let Evaluation = ({ command, run }) => {
  let returnValue = signal();
  let output = () => null;

  return ({ ctx, callNode, prevNode }) => {
    let { fs, cwd } = ctx;

    if (run && !prevNode) {
      output = () =>
        (function* __output() {
          try {
            let text = command();
            let tree = parse(m`_: <^_Expression />`, text);
            let iter = evaluate(tree, builtins);
            let step;
            let stepReturnValue;
            let value = evaluateReturn(iter);

            if (parseTag(getRoot(tree)[0]).value.name === Symbol.for('CallExpression')) {
              iter = value;

              while (!(step = iter.next(stepReturnValue)).done) {
                stepReturnValue = undefined;
                let { value } = step;
                if (isString(value)) {
                  let tag = parseTag(value);

                  if (tag.type === OpenTag) {
                    let { type, name, literalValue, events, isSelfClosing } = tag.value;

                    if (printTag(tag) === '<^>') {
                      yield value;
                    } else {
                      let newTag = buildOpen(
                        buildFlags(tag.value),
                        type,
                        'node',
                        literalValue,
                        freezeRecord({ name }),
                        events,
                        isSelfClosing,
                      );

                      yield printOpen(newTag);
                    }
                  } else {
                    yield value;
                  }
                } else {
                  let { verb } = value;

                  switch (verb) {
                    case 'getFs':
                      stepReturnValue = fs;
                      break;
                    case 'getCwd':
                      stepReturnValue = cwd;
                      break;
                    default:
                      throw new Error();
                  }
                }
              }

              value = step.value;

              if (!isDeepRecord(value)) {
                value = freezeRecord({
                  success: false,
                  data: freezeRecord({ reason: 'BAD_RETURN_VALUE' }),
                });
              }
            } else {
              value = freezeRecord({ success: true, data: value });
            }

            send(returnValue, value);
          } catch (e) {
            send(
              returnValue,
              freezeRecord({
                success: false,
                data: freezeRecord({ reason: 'EVAL_ERROR', message: e.message }),
              }),
            );
          }
        })();
    }

    return __Evaluation({ command, output, returnValue, fs, cwd, prevNode });
  };
};

export default Evaluation;
