const test = require('node:test');
const assert = require('node:assert/strict');
const {createTapTempo} = require('../src/metronome.js');

test('触屏与键盘共用时间序列，四下后可采用 120 BPM', () => {
  const meter = createTapTempo();
  assert.equal(meter.add(1000).kind, 'waiting');
  assert.deepEqual(meter.add(1500), {kind: 'measured', bpm: 120, ready: false});
  assert.equal(meter.add(2000).ready, false);
  assert.deepEqual(meter.add(2500), {kind: 'measured', bpm: 120, ready: true});
});

test('测速范围含 20 与 240 BPM，重复事件和停顿不污染结果', () => {
  const meter = createTapTempo();
  meter.add(0);
  assert.deepEqual(meter.add(100), {kind: 'ignored'});
  meter.add(3000);
  meter.add(6000);
  assert.deepEqual(meter.add(9000), {kind: 'measured', bpm: 20, ready: true});
  assert.deepEqual(meter.add(14000), {kind: 'waiting', restarted: true});
  meter.add(14250);
  meter.add(14500);
  assert.deepEqual(meter.add(14750), {kind: 'measured', bpm: 240, ready: true});
});

test('最近间隔的中位数减弱一次敲击偏差，重测清空旧结果', () => {
  const meter = createTapTempo();
  [0, 500, 1000, 1600, 2100].forEach(time => meter.add(time));
  assert.equal(meter.add(2600).bpm, 120);
  meter.reset();
  assert.deepEqual(meter.add(3000), {kind: 'waiting', restarted: false});
});
