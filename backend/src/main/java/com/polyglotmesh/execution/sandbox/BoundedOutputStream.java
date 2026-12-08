package com.polyglotmesh.execution.sandbox;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public final class BoundedOutputStream extends OutputStream {
    private final int maxBytes;
    private final ByteArrayOutputStream buffer = new ByteArrayOutputStream();
    private boolean truncated;
    public BoundedOutputStream(int maxBytes) { this.maxBytes = maxBytes; }
    @Override public synchronized void write(int value) {
        if (buffer.size() < maxBytes) buffer.write(value); else truncated = true;
    }
    @Override public synchronized void write(byte[] bytes, int offset, int length) throws IOException {
        int remaining = maxBytes - buffer.size();
        if (remaining > 0) buffer.write(bytes, offset, Math.min(length, remaining));
        if (length > remaining) truncated = true;
    }
    public synchronized String content() {
        var value = buffer.toString(StandardCharsets.UTF_8);
        return truncated ? value + "\n[output truncated at configured limit]" : value;
    }
}
