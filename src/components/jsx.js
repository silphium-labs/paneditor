/* global document */
import {
  arrayLast,
  arrayValues,
  freezeRecord,
  isFunction,
  isPlainObject,
  isString,
  recordEntries,
} from '@bablr/agast-helpers/object';
import { buildFlags, indexForTag } from '@bablr/agast-helpers/path';
import { getStreamIterator } from '@bablr/stream-iterator';
import {
  buildNode,
  buildOpenTag,
  buildReference,
  CloseTag,
  Function,
  GapTag,
  LiteralTag,
  NullTag,
  OpenTag,
  parseOpen,
  parseTag,
  parseTagType,
  printReference,
  printTag,
  Property,
  ShiftTag,
  traverseChildrenInner,
  TreeNode,
} from 'agast';
import {
  createComponentRoot,
  createComponentEffect,
  send,
  signal,
  getContext,
  untrackComponent,
  runComponentWithContext,
} from './signal.js';
import classNames from 'classnames';
import { streamFromTree } from 'bablr/enhanceable';

let { body } = document;

// somehow we are ending up with <body> </body>
// it's not there in view-source
body.innerText = '';

let porcelain = { porcelain: true };

let Component = Symbol('Component');
let HtmlNode = Symbol('HtmlNode');
let HtmlStartIndex = Symbol('HtmlStartIndex');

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

export function* Native(dom) {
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

      el.append(document.createTextNode(literalValue.value));
    }

    if (tag.type === CloseTag || (tag.type === OpenTag && tag.value.isSelfClosing)) {
      el = el.parentElement;
    }

    step = iter.next();
  }

  return step.value;
}

export function buildEventFacade(e) {
  let preventDefault = e.preventDefault.bind(e);
  let stopPropagation = e.stopPropagation.bind(e);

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

      return freezeRecord({
        preventDefault,
        stopPropagation,
        data: freezeRecord({ code, key, getModifiers }),
      });
    }

    case 'drop': {
      // if this is a string-ish drop:

      let data;
      if (!e.dataTransfer.files.length) {
        // <* 'string' />
        throw new Error('not implemented');
      } else {
        // else

        // <{__}> `file.js`: <File /> </>

        if (!e.dataTransfer.items[0].webkitGetAsEntry) {
          throw new Error(`Your browser does not support file drag and drop`);
        }

        let gapNodeItems = new WeakMap();

        function* getGapNodeTags(gapNode) {
          let items = gapNodeItems.get(gapNode);

          for (let item of arrayValues(items)) {
            let entry = item.webkitGetAsEntry();

            yield printReference(buildReference(null, entry.name));
            if (entry.isDirectory()) {
              yield '<Directory>';
              let gapNode = buildNode(['<//>']);
              gapNodeItems.set(gapNode, items_);
              yield gapNode;
              yield '</>';
            } else if (entry.isFile()) {
              yield '<File>';
              let gapNode = buildNode(['<//>']);
              gapNodeItems.set(gapNode, file);
              yield gapNode;
              yield '</>';
            } else {
              throw new Error('not implemented');
            }
          }
        }
        let gapNode = buildNode(['<//>']);

        gapNodeItems.set(gapNode, e.dataTransfer.items);

        data = freezeRecord({
          gapNode,
          getGapNodeTags,
        });
      }

      return freezeRecord({ preventDefault, stopPropagation, data });
    }

    default:
      return freezeRecord({ preventDefault, stopPropagation, data: undefined });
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

    path.pop();

    if (path.length) {
      advanceMutablePath(path, finishedNode);
    }
  }
};

export const render = (component) => {
  let rootContext = {
    [Component]: component,
    [HtmlNode]: body,
    [HtmlStartIndex]: 0,
  };

  return __render(rootContext);
};

function __render(rootContext) {
  let iter = ___render(rootContext)[Symbol.iterator]();
  let step;
  do {
    step = iter.next();
  } while (!step.done);

  return step.value;
}

function ___render(rootContext) {
  let returnSignal = signal();

  return createComponentRoot(() => {
    return runComponentWithContext(rootContext, () => {
      return createComponentEffect(() => {
        let callStack = [];
        let componentStack = [];
        let holdingHTMLNode = null;
        let holding = null;
        let shiftStack = [];
        let componentPath = [];
        let context = getContext();
        let htmlNode = context[HtmlNode];
        let resultPath = [];
        let startIndexes = [];
        let startIndex = context[HtmlStartIndex];
        let returnValue = undefined;
        let iter = context[Component]();
        let step = undefined;
        let lastNode = undefined;

        outerloop: do {
          do {
            while (!(step = iter.next(returnValue)).done) {
              let tag_ = step.value;

              if (isPlainObject(tag_)) {
                let { context: context_, scope } = tag_;

                componentStack.push({ iter, resultPath, componentPath });

                callStack.push({
                  context,
                  iter,
                  componentStack,
                  holdingHTMLNode,
                  holding,
                  shiftStack,
                  resultPath,
                  componentPath,
                  htmlNode,
                  startIndexes,
                  startIndex,
                  step,
                  returnValue,
                });

                componentStack = [];
                holdingHTMLNode = null;
                holding = null;
                shiftStack = [];
                resultPath = [];
                componentPath = [];
                startIndexes = [];
                // startIndex = existingStartIndex || htmlNode.children.length;
                startIndex = htmlNode.children.length;
                returnValue = undefined;
                iter = undefined;
                step = undefined;

                let newContext = { ...context, ...context_ };

                context = newContext;

                iter = untrackComponent(() => {
                  return createComponentRoot(() => {
                    let inital = true;

                    return createComponentEffect(() => {
                      if (inital) {
                        inital = false;

                        return runComponentWithContext(newContext, scope);
                      } else {
                        __render(newContext);
                      }
                    });
                  });
                })[Symbol.iterator]();

                context = context_;

                continue outerloop;
              }

              let tag = parseTag(tag_);

              console.log(isFunction(tag_) ? '[Function fn]' : String(tag_));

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
                    componentStack.push({ iter, resultPath, componentPath });

                    let fn = node[1];

                    callStack.push({
                      context,
                      iter,
                      componentStack,
                      holdingHTMLNode,
                      holding,
                      shiftStack,
                      resultPath,
                      componentPath,
                      htmlNode,
                      startIndexes,
                      startIndex,
                      step,
                      returnValue,
                    });

                    componentStack = [];
                    holdingHTMLNode = null;
                    holding = null;
                    shiftStack = [];
                    resultPath = [];
                    componentPath = [];
                    startIndexes = [];
                    // startIndex = existingStartIndex || htmlNode.children.length;
                    startIndex = htmlNode.children.length;
                    returnValue = undefined;
                    iter = undefined;
                    step = undefined;

                    let comp = () => fn({ ctx: context, callNode: node, prevNode: undefined });
                    let context_ = context;

                    iter = untrackComponent(() => {
                      return createComponentRoot(() => {
                        let inital = true;

                        return createComponentEffect(() => {
                          if (inital) {
                            inital = false;

                            return comp();
                          } else {
                            __render(context_);
                          }
                        });
                      });
                    })[Symbol.iterator]();

                    continue outerloop;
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
                    componentStack.push({ iter, resultPath, componentPath });
                    componentPath = [];

                    advanceMutablePath(componentPath, tag_);

                    startIndexes.push(startIndex);
                    startIndex = 0;
                  } else {
                    let isBody = htmlNode === body && name === Symbol.for('body');

                    // if (!isBody && !resultPath.length && !resultPathStack.length) throw new Error();

                    advanceMutablePath(resultPath, tag_);

                    let newNode = name
                      ? isBody
                        ? body
                        : document.createElement(name.description)
                      : null;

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

                    if (!isBody) {
                      if (startIndex !== undefined && startIndex < htmlNode.children.length) {
                        htmlNode.replaceChild(newNode, htmlNode.children[startIndex]);
                      } else {
                        htmlNode.append(newNode);
                      }
                    }

                    returnValue = Object.create(null);

                    for (let { 0: name, 1: localName } of recordEntries(events)) {
                      let signal_ = signal();
                      newNode.addEventListener(name, (e) => {
                        // runWithOwner(owner, () => {
                        send(signal_, buildEventFacade(e));
                        // });
                      });
                      returnValue[localName] = signal_;
                    }

                    if (!isSelfClosing) {
                      startIndexes.push(startIndex);
                      startIndex = 0;

                      htmlNode = newNode;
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
                  let lastNode_ = lastNode;
                  lastNode = arrayLast(resultPath);

                  if (!resultPath.length && shiftStack.length) {
                    resultPath = shiftStack.pop();

                    advanceMutablePath(resultPath, lastNode_);
                  } else if (componentPath.length) {
                    let depth = componentPath.length - 1;

                    let topPathFrame = arrayLast(componentPath);

                    advanceMutablePath(componentPath, tag_);

                    startIndex = startIndexes.pop() + 1;

                    let finishedNode = depth ? arrayLast(topPathFrame)[4] : topPathFrame;

                    if (parseTag(finishedNode[0]).value.isComponent) {
                      let fn = finishedNode[1];

                      callStack.push({
                        context,
                        iter,
                        componentStack,
                        holdingHTMLNode,
                        holding,
                        shiftStack,
                        resultPath,
                        componentPath,
                        htmlNode,
                        startIndexes,
                        startIndex,
                        step,
                        returnValue,
                      });

                      componentStack = [];
                      holdingHTMLNode = null;
                      holding = null;
                      shiftStack = [];
                      resultPath = [];
                      componentPath = [];
                      startIndexes = [];
                      // startIndex = existingStartIndex || htmlNode.children.length;
                      startIndex = htmlNode.children.length;
                      returnValue = undefined;
                      iter = undefined;
                      step = undefined;

                      let ctx = context;
                      let callNode = finishedNode;
                      let prevNode = htmlNode.children[startIndex]?.agAST;
                      let comp = () => fn({ ctx, callNode, prevNode });
                      let newContext = {
                        ...context,
                        [Component]: comp,
                        [HtmlNode]: htmlNode,
                        [HtmlStartIndex]: startIndex,
                      };

                      context = newContext;

                      iter = untrackComponent(() => {
                        return createComponentRoot(() => {
                          let inital = true;

                          return createComponentEffect(() => {
                            if (inital) {
                              inital = false;

                              return runComponentWithContext(newContext, comp);
                            } else {
                              __render(newContext);
                            }
                          });
                        });
                      })[Symbol.iterator]();

                      continue outerloop;
                    }
                  } else {
                    let finishedHtmlNode = htmlNode;

                    finishedHtmlNode.agAST = arrayLast(resultPath);

                    htmlNode = htmlNode.parentElement;

                    advanceMutablePath(resultPath, tag_);

                    freezeNode(finishedHtmlNode.agAST);

                    startIndex = startIndexes.pop() + 1;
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
                  } else if (resultPath.length) {
                    advanceMutablePath(resultPath, node);
                  }
                  break;
                }

                case LiteralTag: {
                  if (componentPath.length) {
                    advanceMutablePath(componentPath, tag_);
                  } else if (resultPath.length) {
                    advanceMutablePath(resultPath, tag_);

                    let textNode = document.createTextNode(tag.value.value);
                    htmlNode.append(textNode);
                  }
                  break;
                }

                default: {
                  if (componentPath.length) {
                    advanceMutablePath(componentPath, tag_);
                  } else if (resultPath.length) {
                    advanceMutablePath(resultPath, tag_);
                  }
                  break;
                }
              }
            }

            let finishedNode = htmlNode.lastChild.agAST;

            if (!nodeIsComplete(finishedNode)) throw new Error();

            send(returnSignal, finishedNode);

            // if (resultPath.length) throw new Error();

            returnValue = returnSignal;

            if (!componentStack.length) break;

            ({ iter, resultPath, componentPath } = componentStack.pop());
            // htmlNode = htmlNode.parentElement;

            if (componentPath.length) {
              advanceMutablePath(componentPath, finishedNode);
            } else if (resultPath.length) {
              advanceMutablePath(resultPath, finishedNode);
            }
          } while (true);

          if (!callStack.length) break;

          ({
            context,
            iter,
            componentStack,
            holdingHTMLNode,
            holding,
            shiftStack,
            resultPath,
            componentPath,
            htmlNode,
            startIndexes,
            startIndex,
            step,
            returnValue,
          } = callStack.pop());
        } while (true);

        return wrap(step.value);
      });
    });
  });
}
