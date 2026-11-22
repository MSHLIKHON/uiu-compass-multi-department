import { test } from 'node:test';
import assert from 'node:assert/strict';
import { installEvents } from '../src/lib/events.js';
test('delegated actions pass JSON values literally and reject unknown or malformed commands', () => {
  const listeners = {}; const calls = [];
  globalThis.document = { addEventListener(type, listener) { listeners[type] = listener; } };
  try {
    installEvents({ save: (...args) => calls.push(args) });
    const attributes = { 'data-ui-change': 'save', 'data-ui-change-args': JSON.stringify(['x\');evil();//', '$value', '$checked']) };
    const element = { disabled: false, tagName: 'SELECT', value: '<img src=x>', checked: true, getAttribute: key => attributes[key] };
    const event = { target: {closest: () => element} };
    listeners.change(event);
    assert.deepEqual(calls[0], ['x\');evil();//', '<img src=x>', true]);
    attributes['data-ui-change'] = 'constructor'; listeners.change(event); assert.equal(calls.length, 1);
    attributes['data-ui-change'] = 'save'; attributes['data-ui-change-args'] = 'not JSON'; listeners.change(event); assert.equal(calls.length, 1);
  } finally { delete globalThis.document; }
});
