import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as tf from '@tensorflow/tfjs';

const read = (p) => readFile(new URL(p, import.meta.url));
const artifact = JSON.parse(await read('../public/ai/cnn/model.json'));
const labels = JSON.parse(await read('../public/ai/cnn/labels.json'));
const bytes = await read('../public/ai/cnn/weights.bin');
const fixture = JSON.parse(await read('./cnn-parity.json'));
await tf.setBackend('cpu');
const model = await tf.loadLayersModel(tf.io.fromMemory({
  modelTopology: artifact.modelTopology,
  weightSpecs: artifact.weightsManifest[0].weights,
  weightData: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
}));
assert.deepEqual(model.inputs[0].shape, [null, 50, 50, 1]);
assert.equal(model.outputs[0].shape[1], 44);
assert.deepEqual(labels.slice(0, 6), ['A','B','C','D','E','F']);
assert.deepEqual(labels.slice(26,36), Array.from({length:10}, (_,i)=>String(i)));
const input = tf.tensor4d(fixture.inputs.flat(), [fixture.inputs.length,50,50,1]);
const output = model.predict(input);
const preds = await output.array();
const maxDiff = Math.max(...preds.flatMap((row,i)=>row.map((p,j)=>Math.abs(p-fixture.probabilities[i][j]))));
assert.ok(maxDiff < 0.002, `CNN parity mismatch: ${maxDiff}`);
console.log('PASS: 44 original classes, shape 50×50×1, max probability error vs Keras:', maxDiff);
input.dispose(); output.dispose(); model.dispose();
