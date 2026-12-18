package com.polyglotmesh.execution;

import static org.junit.jupiter.api.Assertions.*;
import com.polyglotmesh.config.ExecutionProperties;
import com.polyglotmesh.constants.ExecutionStatus;
import com.polyglotmesh.execution.engine.LanguageRegistry;
import com.polyglotmesh.execution.engine.PolyglotExecutionEngine;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

class PolyglotExecutionEngineTest {
    private final ThreadPoolTaskExecutor executor = executor();
    private final PolyglotExecutionEngine engine = new PolyglotExecutionEngine(new ExecutionProperties(15000,50000,4096,2,4,100000),new LanguageRegistry(),executor);
    @AfterEach void close(){executor.shutdown();}
    @Test void executesJavascriptAndCapturesOutput() throws Exception {
        var result=engine.execute("javascript","console.log('mesh-ready')").get();
        assertEquals(ExecutionStatus.SUCCESS,result.status());assertTrue(result.stdout().contains("mesh-ready"));
    }
    @Test void executesPythonAndCapturesOutput() throws Exception {
        var result=engine.execute("python","print('graalpy-ready')").get();
        assertEquals(ExecutionStatus.SUCCESS,result.status());assertTrue(result.stdout().contains("graalpy-ready"));
    }
    @Test void deniesHostAndFilesystemAccess() throws Exception {
        var result=engine.execute("javascript","try { Java.type('java.lang.System').getProperty('user.dir'); console.log('host-visible'); } catch (e) { console.log('host-blocked'); } try { Polyglot.eval('js', \"require('fs')\"); console.log('filesystem-visible'); } catch (e) { console.log('filesystem-blocked'); }").get();
        assertEquals(ExecutionStatus.SUCCESS,result.status());assertTrue(result.stdout().contains("host-blocked"));assertTrue(result.stdout().contains("filesystem-blocked"));
    }
    @Test void capturesGuestErrors() throws Exception {
        var result=engine.execute("javascript","throw new Error('guest-failure')").get();
        assertEquals(ExecutionStatus.ERROR,result.status());assertTrue(result.errorMessage().contains("guest-failure"));
    }
    @Test void cancelsLongRunningGuestCodeAtTimeout() throws Exception {
        var timeoutEngine=new PolyglotExecutionEngine(new ExecutionProperties(300,50000,4096,2,4,Long.MAX_VALUE),new LanguageRegistry(),executor);
        var result=timeoutEngine.execute("javascript","while (true) {} ").get(3,java.util.concurrent.TimeUnit.SECONDS);
        assertEquals(ExecutionStatus.TIMEOUT,result.status());
    }
    private static ThreadPoolTaskExecutor executor(){var e=new ThreadPoolTaskExecutor();e.setCorePoolSize(2);e.setMaxPoolSize(2);e.setQueueCapacity(4);e.initialize();return e;}
}
