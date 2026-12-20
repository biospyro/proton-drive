package com.biospyro.grocel;

import android.os.Bundle;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.WindowManager;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Local plugin: Google Play Games achievements and daily leaderboard (off until res/values/games-ids.xml is filled in).
        registerPlugin(PlayGamesPlugin.class);
        // Local plugin: Google Play Billing for the one-time "Unlock Full Game" purchase (grocel_full_unlock).
        registerPlugin(BillingPlugin.class);
        super.onCreate(savedInstanceState);
        // Keep the screen on while playing, and hide the status and navigation bars (swipe from an edge to show them).
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        hideSystemBars();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    /**
     * Game controllers: the WebView reads them through the web Gamepad API. Android turns an unhandled
     * controller B button into Back, which would also open the pause menu, so B from a controller never
     * becomes Back here. B still reaches the game as a gamepad button (cnidocytes, or "go back" in menus).
     */
    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        boolean handled = super.dispatchKeyEvent(event);
        boolean fromPad = (event.getSource() & InputDevice.SOURCE_GAMEPAD) == InputDevice.SOURCE_GAMEPAD
            || (event.getSource() & InputDevice.SOURCE_JOYSTICK) == InputDevice.SOURCE_JOYSTICK;
        if (fromPad && event.getKeyCode() == KeyEvent.KEYCODE_BUTTON_B) return true;
        return handled;
    }

    private void hideSystemBars() {
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.hide(WindowInsetsCompat.Type.systemBars());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
    }
}
