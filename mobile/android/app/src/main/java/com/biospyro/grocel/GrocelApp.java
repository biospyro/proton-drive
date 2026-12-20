package com.biospyro.grocel;

import android.app.Application;
import com.google.android.gms.games.PlayGamesSdk;

/**
 * Starts Google Play Games as soon as the app process starts, before the WebView and the Capacitor plugins load,
 * so silent sign-in has already settled by the time the game asks for it. Does nothing until
 * res/values/games-ids.xml has the Play Games app id (see mobile/README.md).
 */
public class GrocelApp extends Application {
    /** true once PlayGamesSdk.initialize() has run without an error. PlayGamesPlugin reads it. */
    static volatile boolean playGamesReady = false;

    @Override
    public void onCreate() {
        super.onCreate();
        initPlayGames(this);
    }

    static synchronized boolean initPlayGames(Application app) {
        if (playGamesReady) return true;
        String appId = app.getString(R.string.app_id).trim();
        if (appId.isEmpty()) return false;
        try {
            PlayGamesSdk.initialize(app);
            playGamesReady = true;
        } catch (Exception e) {
            playGamesReady = false;
        }
        return playGamesReady;
    }
}
