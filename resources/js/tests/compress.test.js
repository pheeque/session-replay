import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { gzip } from '../lib/compress.js';

const text = JSON.stringify([{ type: 2, data: { note: 'Grüße — 日本' } }]);

test('gzips the text so the server inflates it back unchanged', async () => {
    const blob = await gzip(text);

    assert.equal(blob.type, 'application/gzip');
    assert.equal(gunzipSync(Buffer.from(await blob.arrayBuffer())).toString('utf8'), text);
});

test('sends plain JSON when compressing fails, as iOS 16 Safari does with NotReadableError', async () => {
    class Failing {
        constructor() {
            return new TransformStream({
                transform() {
                    throw new DOMException('The I/O read operation failed.', 'NotReadableError');
                },
            });
        }
    }

    const blob = await gzip(text, Failing);

    assert.equal(blob.type, 'application/json');
    assert.equal(await blob.text(), text);
});

test('sends plain JSON without CompressionStream', async () => {
    const blob = await gzip(text, null);

    assert.equal(blob.type, 'application/json');
    assert.equal(await blob.text(), text);
});
