package com.biospyro.grocel;

import android.content.Context;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.games.PlayGames;
import com.google.android.gms.games.PlayGamesSdk;

/**
 * Google Play Games achievements for the in-game trophies.
 * Does nothing until res/values/games-ids.xml has the Play Games app id and achievement ids (see mobile/README.md).
 * The game calls unlock({key}) with a trophy key such as "sunny_shallows_surveyed"; this looks up the string
 * resource achievement_<key> and unlocks that achievement.
 */
@CapacitorPlugin(name = "PlayGames")
public class PlayGamesPlugin extends Plugin {
    private boolean ready = false;

    @Override
    public void load() {
        String appId = getContext().getString(R.string.app_id).trim();
        if (appId.isEmpty()) return;
        PlayGamesSdk.initialize(getContext());
        ready = true;
    }

    private void signedIn(Runnable yes, Runnable no) {
        PlayGames.getGamesSignInClient(getActivity()).isAuthenticated().addOnCompleteListener(t -> {
            if (t.isSuccessful() && t.getResult() != null && t.getResult().isAuthenticated()) yes.run();
            else no.run();
        });
    }

    private JSObject result(String key, boolean value) {
        JSObject r = new JSObject();
        r.put("ready", ready);
        r.put(key, value);
        return r;
    }

    @PluginMethod
    public void status(PluginCall call) {
        if (!ready) { call.resolve(result("signedIn", false)); return; }
        signedIn(() -> call.resolve(result("signedIn", true)), () -> call.resolve(result("signedIn", false)));
    }

    @PluginMethod
    public void signIn(PluginCall call) {
        if (!ready) { call.resolve(result("signedIn", false)); return; }
        PlayGames.getGamesSignInClient(getActivity()).signIn().addOnCompleteListener(t ->
            call.resolve(result("signedIn", t.isSuccessful() && t.getResult() != null && t.getResult().isAuthenticated())));
    }

    @PluginMethod
    public void unlock(PluginCall call) {
        String id = achievementId(call.getString("key", ""));
        if (!ready || id.isEmpty()) { call.resolve(result("unlocked", false)); return; }
        signedIn(() -> {
            PlayGames.getAchievementsClient(getActivity()).unlock(id);
            call.resolve(result("unlocked", true));
        }, () -> call.resolve(result("unlocked", false)));
    }

    @PluginMethod
    public void show(PluginCall call) {
        if (!ready) { call.reject("Play Games is not set up"); return; }
        PlayGames.getAchievementsClient(getActivity()).getAchievementsIntent()
            .addOnSuccessListener(intent -> { getActivity().startActivityForResult(intent, 9003); call.resolve(); })
            .addOnFailureListener(e -> call.reject(e.getMessage()));
    }

    private String achievementId(String key) {
        if (key == null || !key.matches("[a-z0-9_]+")) return "";
        Context c = getContext();
        int res = c.getResources().getIdentifier("achievement_" + key, "string", c.getPackageName());
        return res == 0 ? "" : c.getString(res).trim();
    }
}
