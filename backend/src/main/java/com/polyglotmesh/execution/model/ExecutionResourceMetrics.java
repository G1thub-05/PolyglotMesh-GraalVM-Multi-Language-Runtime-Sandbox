package com.polyglotmesh.execution.model;

import java.lang.management.ManagementFactory;

/** Host JVM measurements captured around one execution task. */
public final class ExecutionResourceMetrics {
    private static final java.lang.management.ThreadMXBean THREADS = ManagementFactory.getThreadMXBean();
    private static final com.sun.management.ThreadMXBean ALLOCATIONS = THREADS instanceof com.sun.management.ThreadMXBean bean ? bean : null;

    static {
        if (THREADS.isThreadCpuTimeSupported() && !THREADS.isThreadCpuTimeEnabled()) {
            try { THREADS.setThreadCpuTimeEnabled(true); } catch (SecurityException ignored) { }
        }
        if (ALLOCATIONS != null && ALLOCATIONS.isThreadAllocatedMemorySupported() && !ALLOCATIONS.isThreadAllocatedMemoryEnabled()) {
            try { ALLOCATIONS.setThreadAllocatedMemoryEnabled(true); } catch (SecurityException ignored) { }
        }
    }

    private ExecutionResourceMetrics() { }

    public static Snapshot start() {
        long threadId = Thread.currentThread().threadId();
        long cpuNanos = THREADS.isCurrentThreadCpuTimeSupported() && THREADS.isThreadCpuTimeEnabled()
                ? THREADS.getThreadCpuTime(threadId) : -1;
        long allocatedBytes = ALLOCATIONS != null && ALLOCATIONS.isThreadAllocatedMemoryEnabled()
                ? ALLOCATIONS.getThreadAllocatedBytes(threadId) : -1;
        return new Snapshot(threadId, cpuNanos, allocatedBytes, System.nanoTime());
    }

    public static Reading finish(Snapshot snapshot) {
        if (snapshot == null) return new Reading(null, null);
        long elapsed = Math.max(1, System.nanoTime() - snapshot.wallNanos());
        long cpu = snapshot.cpuNanos() < 0 ? -1 : THREADS.getThreadCpuTime(snapshot.threadId());
        Double cpuPercent = cpu < 0 ? null : Math.max(0, Math.min(100, (cpu - snapshot.cpuNanos()) * 100d / elapsed));
        long allocated = ALLOCATIONS != null && snapshot.allocatedBytes() >= 0
                ? ALLOCATIONS.getThreadAllocatedBytes(snapshot.threadId()) : -1;
        Double heapMb = allocated < 0 ? null : Math.max(0, allocated - snapshot.allocatedBytes()) / (1024d * 1024d);
        return new Reading(cpuPercent, heapMb);
    }

    public record Snapshot(long threadId, long cpuNanos, long allocatedBytes, long wallNanos) { }
    public record Reading(Double cpuUsagePercent, Double memoryUsageMb) { }
}
