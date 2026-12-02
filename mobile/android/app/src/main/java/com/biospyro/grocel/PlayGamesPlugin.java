package com.biospyro.grocel;

import android.content.Context;
import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.games.PlayGames;
import com.google.android.gms.games.PlayGamesSdk;
import com.google.android.gms.games.leaderboard.LeaderboardVariant;

/**
 * Google Play Games: achievements for the in-game trophies, and the daily challenge leaderboard.
 * Does nothing until res/values/games-ids.xml has the Play Games app id (see mobile/README.md).
 * Trophies: the game calls unlock({key}) with a trophy key such as "sunny_shallows_surveyed"; this looks up the
 * string resource achievement_<key> and unlocks that achievement.
 * Daily challenge: isAvailable() is true only when leaderboard_daily is filled in too; submitScore({score}) and
 * showLeaderboard() use it.
 */
@CapacitorPlugin(name = "PlayGames")
public class PlayGamesPlugin extends Plugin {
    private static final int RC_ACHIEVEMENTS = 9003;
    private static final int RC_LEADERBOARD = 9004;
    private boolean ready = false;

    @Override
    public void load() {
        String appId = getContext().getString(R.string.app_id).trim();
        if (appId.isEmpty()) return;
        try {
            PlayGamesSdk.initialize(getContext());
            ready = true;
        } catch (Exception e) {
            ready = false;
        }
    }

    private String boardId() {
        return getContext().getString(R.string.leaderboard_daily).trim();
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
    public void isAvailable(PluginCall call) {
        call.resolve(result("available", ready && !boardId().isEmpty()));
    }

    @PluginMethod
    public void signIn(PluginCall call) {
        if (!ready) { call.resolve(result("signedIn", false)); return; }
        signedIn(() -> call.resolve(result("signedIn", true)), () ->
            PlayGames.getGamesSignInClient(getActivity()).signIn().addOnCompleteListener(t ->
                call.resolve(result("signedIn", t.isSuccessful() && t.getResult() != null && t.getResult().isAuthenticated()))));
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
            .addOnSuccessListener(intent -> { getActivity().startActivityForResult(intent, RC_ACHIEVEMENTS); call.resolve(); })
            .addOnFailureListener(e -> call.reject(e.getMessage()));
    }

    @PluginMethod
    public void submitScore(PluginCall call) {
        Integer score = call.getInt("score");
        if (!ready || boardId().isEmpty() || score == null) { call.reject("Play Games is not set up"); return; }
        PlayGames.getLeaderboardsClient(getActivity()).submitScore(boardId(), score.longValue());
        call.resolve();
    }

    @PluginMethod
    public void showLeaderboard(PluginCall call) {
        if (!ready || boardId().isEmpty()) { call.reject("Play Games is not set up"); return; }
        PlayGames.getLeaderboardsClient(getActivity())
            .getLeaderboardIntent(boardId(), LeaderboardVariant.TIME_SPAN_DAILY, LeaderboardVariant.COLLECTION_PUBLIC)
            .addOnSuccessListener((Intent intent) -> { getActivity().startActivityForResult(intent, RC_LEADERBOARD); call.resolve(); })
            .addOnFailureListener(e -> call.reject(e.getMessage()));
    }

    private String achievementId(String key) {
        if (key == null || !key.matches("[a-z0-9_]+")) return "";
        Context c = getContext();
        int res = c.getResources().getIdentifier("achievement_" + key, "string", c.getPackageName());
        return res == 0 ? "" : c.getString(res).trim();
    }
}
