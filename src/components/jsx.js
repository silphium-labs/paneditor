/* global document */
import {
  arrayLast,
  freezeRecord,
  isFunction,
  isString,
  recordEntries,
} from '@bablr/agast-helpers/object';
import { buildFlags, indexForTag } from '@bablr/agast-helpers/path';
import { getStreamIterator } from '@bablr/stream-iterator';
import {
  buildNode,
  buildOpenTag,
  CloseTag,
  Function,
  GapTag,
  LiteralTag,
  NullTag,
  OpenTag,
  parseOpen,
  parseTag,
  parseTagType,
  printTag,
  Property,
  ShiftTag,
  traverseChildrenInner,
  TreeNode,
} from 'agast';
import {
  untrackComponent,
  createComponentRoot,
  createComponentEffect,
  send,
  signal,
} from './signal.js';
import classNames from 'classnames';
import { streamFromTree } from 'bablr/enhanceable';

let porcelain = { porcelain: true };

let propertyIsFull = (property) => {
  if (isString(property)) return true;

  return property.length >= 5;
};

let nodeIsComplete = (node) => {
  let openTag = getOpenTag(node);
  if (!openTag) return false;
  let sigilTag = parseTag(openTag);
  return sigilTag.type !== OpenTag || sigilTag.value.isSelfClosing ? true : !!getCloseTag(node);
};

let getOpenTag = (node) => {
  let tag = node[0];
  return parseTagType(tag) === OpenTag ? tag : null;
};

let getCloseTag = (node) => {
  let tag = node[node.length - 1];
  return isString(tag) && parseTagType(tag) === CloseTag ? tag : null;
};

let freezeNode = buildNode;

export function* native(dom) {
  let open = parseOpen(dom[0]);
  let { type, name, literalValue, attributes, events, isSelfClosing } = open;

  let flags = freezeRecord({ ...buildFlags(open), component: false });

  yield printTag(
    buildOpenTag(flags, type, name, literalValue, attributes, events, isSelfClosing),
    porcelain,
  );

  for (let child of traverseChildrenInner(dom)) {
    if (!isFunction(child)) {
      yield child;
    }
  }

  yield '</>';
}

function* wrap(value) {
  return value;
}

export const render = (component, htmlRoot) => {
  let iter = __render(() => component, htmlRoot)[Symbol.iterator]();
  let step;
  do {
    step = iter.next();
  } while (!step.done);

  return step.value;
};

let allModifiers = [
  'Fn',
  'Hyper',
  'OS',
  'Super',
  'Win',
  'Control',
  'Shift',
  'Alt',
  'Meta',
  'Accel',
  'ScrollLock',
  'CapsLock',
  'SymbolLock',
];

function applyTagsToElement(el, tags) {
  let iter = getStreamIterator(tags);

  let referenceTag = null;

  let step = iter.next();

  while (true) {
    if (step.done) break;

    let tag = parseTag(step.value);

    if (tag.type === OpenTag) {
      let node = document.createElement('node');
      let names = classNames({
        escape: referenceTag?.value.type === '@',
        token: tag.value.isToken,
        trivia: referenceTag?.value.type === '#',
        intrinsic: referenceTag?.value.flags.intrinsic || false,
      });
      if (tag.value.name) {
        node.setAttribute('name', tag.value.name?.description);
      }
      if (names) {
        node.setAttribute('class', names);
      }

      el.append(node);
      el = node;
    }

    if (tag.type === LiteralTag || (tag.type === OpenTag && tag.value.literalValue)) {
      let literalValue = tag.type === LiteralTag ? tag.value : tag.value.literalValue;

      let lines = literalValue.value.split(/\r\n|\r|\n/g);

      let first = true;
      for (let line of lines) {
        if (!first) el.append(document.createElement('br'));
        el.append(document.createTextNode(line));
        first = false;
      }
    }

    if (tag.type === CloseTag || (tag.type === OpenTag && tag.value.isSelfClosing)) {
      el = el.parentElement;
    }

    step = iter.next();
  }

  return step.value;
}

export function buildEventFacade(e) {
  switch (e.type) {
    case 'keydown':
    case 'keyup': {
      let { code, key } = e;

      let getModifiers = () => {
        let modifiers = {};
        for (let modifier of allModifiers) {
          modifiers[modifier] = e.getModifierState(modifier);
        }
        return modifiers;
      };

      if (key[0] >= 'A' && key[0] <= 'Z' && key.length > 1) {
        key = null;
      }

      return freezeRecord({ code, key, getModifiers });
    }

    case 'drop': {
      let { items } = e.dataTransfer;

      return [...items].map((item) => {
        let { kind, type } = item;

        switch (kind) {
          case 'file':
            debugger;
            e.dataTransfer.items[0].getAsFileSystemHandle().then((bytes) => {
              debugger;
            });

            break;
          case 'string':
            break;
          default:
            throw new Error();
        }

        // <* 'string' />
        // <{__}> `file.js`: <File /> </>

        return freezeRecord({});
      });
    }

    default:
      return freezeRecord({});
  }
}

let advanceMutablePath = (path, tag) => {
  let tag_ = parseTag(tag);
  if (tag_.type === OpenTag) {
    path.push([]);
  }

  let node = arrayLast(path);

  if ([OpenTag, CloseTag, LiteralTag].includes(tag_.type)) {
    node.push(printTag(tag_, { porcelain: true }));
  } else if (tag_.type === Property || tag_.type === Function) {
    node.push(tag_.value);
  } else {
    let property = node.length > 1 && arrayLast(node);

    if (!property || propertyIsFull(property)) {
      property = [];
      node.push(property);
    }

    for (let i = property.length; i < indexForTag(tag); i++) {
      property[i] = '';
    }

    // make NullTag and GapTag into NullNode and GapNode

    if ([NullTag, GapTag].includes(tag_.type)) {
      property.push(freezeNode([printTag(tag_, { porcelain: true })]));
    } else if (isString(tag)) {
      property.push(printTag(tag_, { porcelain: true }));
    } else {
      property.push(tag_.value);
    }

    if (propertyIsFull(property)) {
      freezeNode(property);
    }
  }

  if (tag_.type === CloseTag || (tag_.type === OpenTag && tag_.value.isSelfClosing)) {
    let finishedNode = freezeNode(node);

    if (path.length > 1) {
      path.pop();

      advanceMutablePath(path, finishedNode);
    }
  }
};

function __render(component, htmlRoot, startIndex_, endIndex) {
  let returnSignal = signal();

  return createComponentRoot(() => {
    return createComponentEffect(() => {
      let iter = component()[Symbol.iterator]();
      let stack = [];
      let holdingHTMLNode = null;
      let holding = null;
      let step;
      let shiftStack = [];
      let resultPath = [];
      let componentPath = [];
      let htmlNode = htmlRoot;
      let startIndex = startIndex_ || 0;
      let startIndexes = [];
      let returnValue = undefined;

      do {
        loop: while (!(step = iter.next(returnValue)).done) {
          let tag_ = step.value;
          let tag = parseTag(tag_);

          returnValue = undefined;

          switch (tag.type) {
            case TreeNode:
            case Property: {
              let node = tag.type === Property ? tag.value[4] : tag.value;
              let sigilTag = parseTag(node[0]);
              if (sigilTag.value.isComponent || componentPath.length) {
                advanceMutablePath(componentPath, tag_);
              } else {
                advanceMutablePath(resultPath, tag_);
                // TODO add to DOM

                applyTagsToElement(htmlNode, streamFromTree(node));
              }

              if (sigilTag.value.isComponent) {
                stack.push({ iter, resultPath, componentPath });
                componentPath = [];
                resultPath = [];

                let fn = node[1];

                iter = untrackComponent(() => {
                  return __render(
                    () => fn(node),
                    htmlNode,
                    htmlNode.children.length,
                    htmlNode.children.length,
                  );
                });
                continue loop;
              }
              break;
            }

            case OpenTag: {
              let { isComponent, name, literalValue, attributes, events, isSelfClosing } =
                tag.value;

              if (printTag(tag) === '<^>') {
                shiftStack.push(resultPath);
                resultPath = [];
              } else if (isComponent || componentPath.length) {
                stack.push({ iter, resultPath, componentPath });
                componentPath = [];

                advanceMutablePath(componentPath, tag_);

                startIndexes.push(startIndex);
                startIndex = 0;
              } else {
                advanceMutablePath(resultPath, tag_);

                let newNode = name ? document.createElement(name.description) : null;

                for (let { 0: key, 1: value } of recordEntries(attributes)) {
                  newNode.setAttribute(key, value);
                }

                if (literalValue) {
                  let textNode = document.createTextNode(literalValue.value.value);
                  if (name) {
                    newNode.append(textNode);
                  } else {
                    newNode = textNode;
                  }
                }

                if (startIndex !== undefined && startIndex < htmlNode.children.length) {
                  htmlNode.replaceChild(newNode, htmlNode.children[startIndex]);
                } else {
                  htmlNode.append(newNode);
                }

                returnValue = Object.create(null);
                for (let { 0: name, 1: localName } of recordEntries(events)) {
                  let signal_ = signal();
                  newNode.addEventListener(name, (e) => {
                    send(signal_, buildEventFacade(e));
                  });
                  returnValue[localName] = signal_;
                }

                if (!isSelfClosing) {
                  startIndexes.push(startIndex);
                  startIndex = 0;

                  htmlNode = name ? newNode : htmlNode;
                } else {
                  startIndex++;
                }
              }

              break;
            }

            case Function: {
              let fn = tag.value;

              if (!componentPath.length) throw new Error();
              let openTag = parseTag(arrayLast(componentPath)[0]);
              if (!openTag || !openTag.value.isComponent) throw new Error();

              advanceMutablePath(componentPath, fn);

              if (openTag.value.isSelfClosing) {
                throw new Error();
              }

              break;
            }

            case CloseTag: {
              if (
                resultPath.length === 1 &&
                nodeIsComplete(arrayLast(resultPath)) &&
                shiftStack.length
              ) {
                let node = arrayLast(resultPath);
                resultPath = shiftStack.pop();

                advanceMutablePath(resultPath, node);
              } else if (componentPath.length) {
                let depth = componentPath.length - 1;
                advanceMutablePath(componentPath, tag_);

                startIndex = startIndexes.pop() + 1;

                let finishedNode = depth
                  ? arrayLast(arrayLast(componentPath))[4]
                  : arrayLast(componentPath);

                if (parseTag(finishedNode[0]).value.isComponent) {
                  componentPath = [];
                  resultPath = [];

                  let fn = finishedNode[1];

                  let startIndex_ = startIndex;
                  let htmlNode_ = htmlNode;
                  iter = untrackComponent(() => {
                    return __render(
                      () => {
                        return fn(finishedNode, htmlNode_.children[startIndex_]?.agAST);
                      },
                      htmlNode_,
                      htmlNode_.children.length,
                      htmlNode_.children.length,
                    );
                  });

                  continue loop;
                }
              } else {
                let lastResultPath = resultPath;
                advanceMutablePath(resultPath, tag_);

                startIndex = startIndexes.pop() + 1;

                htmlNode.agAST = arrayLast(resultPath);

                // if (lastResultPath.depth) {
                htmlNode = htmlNode.parentElement;
                // }
              }

              break;
            }

            case ShiftTag: {
              holdingHTMLNode = htmlNode;
              holding = arrayLast(resultPath);

              htmlNode = htmlNode.parentElement;
              resultPath.pop();
              break;
            }

            case GapTag: {
              if (holdingHTMLNode) {
                htmlNode.append(holdingHTMLNode);
                holdingHTMLNode = null;
                startIndex = 1;
              }

              let node = holding || buildNode(['<//>']);

              if (componentPath.length) {
                advanceMutablePath(componentPath, node);
              } else if (resultPath) {
                advanceMutablePath(resultPath, node);
              }
              break;
            }

            case LiteralTag: {
              if (componentPath.length) {
                advanceMutablePath(componentPath, tag_);
              } else if (resultPath) {
                advanceMutablePath(resultPath, tag_);

                let textNode = document.createTextNode(tag.value.value);
                htmlNode.append(textNode);
              }
              break;
            }

            default: {
              if (componentPath.length) {
                advanceMutablePath(componentPath, tag_);
              } else if (resultPath) {
                advanceMutablePath(resultPath, tag_);
              }
              break;
            }
          }
        }

        if (!htmlNode.agAST) {
          htmlNode = htmlNode.lastChild;
        }

        let finishedNode = resultPath?.node || htmlNode.agAST;

        send(returnSignal, finishedNode);

        returnValue = returnSignal;

        if (!stack.length) break;

        ({ iter, resultPath, componentPath } = stack.pop());
        htmlNode = htmlNode.parentElement;

        if (componentPath.length) {
          advanceMutablePath(componentPath, finishedNode);
        } else if (resultPath.length) {
          advanceMutablePath(resultPath, finishedNode);
        }
      } while (true);

      return wrap(step.value);
    });
  });
}
