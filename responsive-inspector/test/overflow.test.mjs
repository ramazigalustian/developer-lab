import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inspectOverflow, summarizeInspection} from '../overflow.mjs';

test('fits viewport', () => assert.deepEqual(inspectOverflow([{name:'main',left:0,right:320}],320),[]));
test('detects right overflow', () => assert.deepEqual(inspectOverflow([{name:'card',left:10,right:350}],320),[{name:'card',left:0,right:30}]));
test('detects left overflow', () => assert.deepEqual(inspectOverflow([{name:'card',left:-8,right:200}],320),[{name:'card',left:8,right:0}]));
test('ignores subpixel rounding', () => assert.deepEqual(inspectOverflow([{name:'card',left:-0.5,right:320.5}],320),[]));
test('detects overflow on both sides', () => assert.deepEqual(inspectOverflow([{name:'card',left:-4,right:330}],320),[{name:'card',left:4,right:10}]));

test('summarizes clean layout', () => assert.deepEqual(summarizeInspection(320,320,[]),{overflowPx:0,elementCount:0,hasOverflow:false}));
test('reports document overflow without element findings', () => assert.deepEqual(summarizeInspection(320,350,[]),{overflowPx:30,elementCount:0,hasOverflow:true}));
test('reports left overflow even with unchanged scroll width', () => assert.deepEqual(summarizeInspection(320,320,[{left:10,right:0}]),{overflowPx:10,elementCount:1,hasOverflow:true}));
test('ignores one-pixel document rounding', () => assert.equal(summarizeInspection(320,321,[]).hasOverflow,false));
