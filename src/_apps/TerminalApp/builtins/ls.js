import * as Tags from '@bablr/agast-helpers/tags';
import { get } from '@bablr/agast-helpers/path';
import { freezeRecord, isString } from '@bablr/agast-helpers/object';
import { parseTag, printString } from 'agast';
import { getContext } from '../../../components/signal.js';

function* __ls({ flags, dir }) {
  let { fs, cwd } = getContext();
  let resolvedDir = dir ? [].concat(cwd(), [dir]) : cwd();

  let target = resolvedDir.length ? get(resolvedDir, fs()) : fs();

  if (!target) {
    throw new Error('not found');
  }

  if (flags.all) {
    yield '<Directory>';
    yield printString('./');
    yield '</>';
    yield String.raw`<* '\n' />`;
    if (resolvedDir.length) {
      yield '<Directory>';
      yield printString('../');
      yield '</>';
      yield String.raw`<* '\n' />`;
    }
  }

  for (let tag of Tags.traverseChildren(target)) {
    let isDir = parseTag(tag[4][0]).value.name === Symbol.for('Directory');

    yield isDir ? '<Directory>' : '<File>';
    yield printString((flags.all ? './' : '') + parseTag(tag[0]).value.name + (isDir ? '/' : ''));
    yield '</>';
    yield String.raw`<* '\n' />`;
  }

  return freezeRecord({ success: true, data: undefined });
}

let ls = (dir, flags = freezeRecord({ all: false })) => {
  if (isString(flags)) {
    flags = freezeRecord({ all: flags.includes('a') });
  }

  return __ls({ dir, flags });
};

export default ls;
