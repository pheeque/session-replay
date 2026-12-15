// Gzips text for upload, or returns it uncompressed when the browser cannot. The stream starts from the encoded bytes,
// not Blob.stream(): iOS 16 Safari can fail to read a Blob's stream (NotReadableError) and reports that as an
// unhandled rejection. Any other failure while compressing also falls back to plain JSON, so the batch is still sent.
export async function gzip(text, Compression = globalThis.CompressionStream) {
    const plain = () => new Blob([text], { type: 'application/json' });

    if (!Compression) return plain();

    try {
        const bytes = new TextEncoder().encode(text);
        const source = new ReadableStream({
            start(controller) {
                controller.enqueue(bytes);
                controller.close();
            },
        });

        return new Blob([await new Response(source.pipeThrough(new Compression('gzip'))).arrayBuffer()], { type: 'application/gzip' });
    } catch {
        return plain();
    }
}
