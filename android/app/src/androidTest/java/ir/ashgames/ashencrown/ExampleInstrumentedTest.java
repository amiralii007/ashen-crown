package ir.ashgames.ashencrown;

import static org.junit.Assert.*;

import android.content.Context;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class ExampleInstrumentedTest {
    @Test
    public void useAppContext() {
        Context appContext = InstrumentationRegistry.getInstrumentation().getTargetContext();
        // debug builds use applicationIdSuffix ".debug"
        String pkg = appContext.getPackageName();
        assertTrue(pkg.equals("ir.ashgames.ashencrown") || pkg.equals("ir.ashgames.ashencrown.debug"));
    }
}
