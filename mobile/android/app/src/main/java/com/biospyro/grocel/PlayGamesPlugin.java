package com.biospyro.grocel;

import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.games.GamesSignInClient;
import com.google.android.gms.games.LeaderboardsClient;
import com.google.android.gms.games.PlayGames;
import com.google.android.gms.games.PlayGamesSdk;
import com.google.android.gms.games.leaderboard.LeaderboardVariant;

/**
 * Google Play Games leaderboard for the daily challenge.
 *
 * Off until both ids in res/values/games.xml are filled in (see mobile/README.md).
 * While they are empty the plugin never starts Play Games, and the game's JavaScript
 * sees available:false and hides every leaderboard button.
 */
@CapacitorPlugin(name = "PlayGames")
public class PlayGamesPlugin extends Plugin {
    private static final int RC_LEADERBOARD = 9004;
    private boolean ready = false;

    private String appId() {
        return getContext().getString(R.string.game_services_project_id).trim();
    }

    private String boardId() {
        return getContext().getString(R.string.leaderboard_daily).trim();
    }

    @Override
    public void load() {
        if (!appId().isEmpty()) {
            try {
                PlayGamesSdk.initialize(getContext());
                ready = true;
            } catch (Exception e) {
                ready = false;
            }
        }
    }

    @PluginMethod
    public void isAvailable(PluginCall call) {
        JSObject r = new JSObject();
        r.put("available", ready && !boardId().isEmpty());
        call.resolve(r);
    }

    @PluginMethod
    public void signIn(PluginCall call) {
        if (!ready) {
            call.reject("Play Games is not set up");
            return;
        }
        GamesSignInClient c = PlayGames.getGamesSignInClient(getActivity());
        c.isAuthenticated().addOnCompleteListener(t -> {
            if (t.isSuccessful() && t.getResult().isAuthenticated()) {
                resolveSignedIn(call, true);
                return;
            }
            c.signIn().addOnCompleteListener(t2 -> resolveSignedIn(call, t2.isSuccessful() && t2.getResult().isAuthenticated()));
        });
    }

    private void resolveSignedIn(PluginCall call, boolean ok) {
        JSObject r = new JSObject();
        r.put("signedIn", ok);
        call.resolve(r);
    }

    @PluginMethod
    public void submitScore(PluginCall call) {
        Integer score = call.getInt("score");
        if (!ready || boardId().isEmpty() || score == null) {
            call.reject("Play Games is not set up");
            return;
        }
        PlayGames.getLeaderboardsClient(getActivity()).submitScore(boardId(), score.longValue());
        call.resolve();
    }

    @PluginMethod
    public void showLeaderboard(PluginCall call) {
        if (!ready || boardId().isEmpty()) {
            call.reject("Play Games is not set up");
            return;
        }
        LeaderboardsClient lb = PlayGames.getLeaderboardsClient(getActivity());
        lb.getLeaderboardIntent(boardId(), LeaderboardVariant.TIME_SPAN_DAILY, LeaderboardVariant.COLLECTION_PUBLIC)
            .addOnSuccessListener((Intent intent) -> {
                getActivity().startActivityForResult(intent, RC_LEADERBOARD);
                call.resolve();
            })
            .addOnFailureListener(e -> call.reject(e.getMessage()));
    }
}
