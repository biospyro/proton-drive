package com.biospyro.grocel;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Google Play Billing for the one-time "Unlock Full Game" product (grocel_full_unlock, non-consumable).
 * queryProduct({productId}) -> {ok, price, title}: the localized price from Play.
 * purchase({productId}) -> {state: "purchased" | "pending" | "cancelled" | "error", owned}: opens the Play purchase
 *   sheet; a PURCHASED purchase is acknowledged straight away (Play refunds unacknowledged purchases after 3 days).
 * restorePurchases() -> {ok, owned, products}: asks Play which in-app products this account owns, and acknowledges
 *   any that are still unacknowledged. ok is false when Play could not be reached (offline), so the game keeps its
 *   cached unlock instead of locking a paying player out.
 * Also fires a "purchaseUpdated" event ({owned, productId}) when a purchase completes outside a purchase() call,
 *   for example a pending payment that clears later.
 */
@CapacitorPlugin(name = "Billing")
public class BillingPlugin extends Plugin implements PurchasesUpdatedListener {
    private BillingClient client;
    private final List<Runnable> waiting = new ArrayList<>();
    private boolean connecting = false;
    private PluginCall purchaseCall;
    private String purchaseProduct;

    @Override
    public void load() {
        client = BillingClient.newBuilder(getContext())
            .setListener(this)
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection()
            .build();
        connect(null, null);
    }

    @Override
    protected void handleOnDestroy() {
        if (client != null) client.endConnection();
    }

    /** Runs ok once Play Billing is connected, or fail (with a reason) if it can't connect. */
    private synchronized void connect(Runnable ok, java.util.function.Consumer<String> fail) {
        if (client.isReady()) { if (ok != null) ok.run(); return; }
        if (ok != null) waiting.add(() -> { if (client.isReady()) ok.run(); else if (fail != null) fail.accept("Google Play is not available right now"); });
        if (connecting) return;
        connecting = true;
        client.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(BillingResult r) { drain(); }

            @Override
            public void onBillingServiceDisconnected() { drain(); }
        });
    }

    private void drain() {
        List<Runnable> todo;
        synchronized (this) {
            connecting = false;
            todo = new ArrayList<>(waiting);
            waiting.clear();
        }
        for (Runnable r : todo) r.run();
    }

    private String productId(PluginCall call) {
        return call.getString("productId", "grocel_full_unlock");
    }

    private void details(String id, java.util.function.Consumer<ProductDetails> yes, java.util.function.Consumer<String> no) {
        QueryProductDetailsParams p = QueryProductDetailsParams.newBuilder()
            .setProductList(Collections.singletonList(QueryProductDetailsParams.Product.newBuilder()
                .setProductId(id).setProductType(BillingClient.ProductType.INAPP).build()))
            .build();
        client.queryProductDetailsAsync(p, (r, res) -> {
            List<ProductDetails> list = res == null ? null : res.getProductDetailsList();
            if (r.getResponseCode() == BillingClient.BillingResponseCode.OK && list != null && !list.isEmpty()) yes.accept(list.get(0));
            else no.accept(r.getDebugMessage() == null || r.getDebugMessage().isEmpty() ? "Product not found" : r.getDebugMessage());
        });
    }

    @PluginMethod
    public void queryProduct(PluginCall call) {
        String id = productId(call);
        connect(() -> details(id, d -> {
            JSObject o = new JSObject();
            o.put("ok", true);
            o.put("productId", id);
            o.put("title", d.getName());
            ProductDetails.OneTimePurchaseOfferDetails offer = d.getOneTimePurchaseOfferDetails();
            o.put("price", offer != null ? offer.getFormattedPrice() : "");
            call.resolve(o);
        }, why -> call.resolve(fail(why))), why -> call.resolve(fail(why)));
    }

    @PluginMethod
    public void purchase(PluginCall call) {
        String id = productId(call);
        if (purchaseCall != null) { call.resolve(state("error", false, "A purchase is already open")); return; }
        connect(() -> details(id, d -> getActivity().runOnUiThread(() -> {
            BillingFlowParams f = BillingFlowParams.newBuilder()
                .setProductDetailsParamsList(Collections.singletonList(
                    BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d).build()))
                .build();
            purchaseCall = call;
            purchaseProduct = id;
            BillingResult r = client.launchBillingFlow(getActivity(), f);
            int code = r.getResponseCode();
            if (code == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
                finishPurchase(state("purchased", true, null));
            } else if (code != BillingClient.BillingResponseCode.OK) {
                finishPurchase(state("error", false, r.getDebugMessage()));
            }
        }), why -> call.resolve(state("error", false, why))), why -> call.resolve(state("error", false, why)));
    }

    @PluginMethod
    public void restorePurchases(PluginCall call) {
        connect(() -> client.queryPurchasesAsync(
            QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(),
            (r, list) -> {
                if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) { call.resolve(fail(r.getDebugMessage())); return; }
                String want = productId(call);
                boolean owned = false;
                com.getcapacitor.JSArray products = new com.getcapacitor.JSArray();
                for (Purchase p : list) {
                    if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED) continue;
                    acknowledge(p);
                    for (String pid : p.getProducts()) { products.put(pid); if (pid.equals(want)) owned = true; }
                }
                JSObject o = new JSObject();
                o.put("ok", true);
                o.put("owned", owned);
                o.put("products", products);
                call.resolve(o);
            }), why -> call.resolve(fail(why)));
    }

    @Override
    public void onPurchasesUpdated(BillingResult r, List<Purchase> purchases) {
        int code = r.getResponseCode();
        boolean owned = false, pending = false;
        if (code == BillingClient.BillingResponseCode.OK && purchases != null) {
            for (Purchase p : purchases) {
                if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) { acknowledge(p); owned = true; }
                else if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) pending = true;
                if (purchaseCall == null && p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
                    for (String pid : p.getProducts()) {
                        JSObject e = new JSObject();
                        e.put("owned", true);
                        e.put("productId", pid);
                        notifyListeners("purchaseUpdated", e);
                    }
                }
            }
        }
        if (purchaseCall == null) return;
        if (owned || code == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) finishPurchase(state("purchased", true, null));
        else if (pending) finishPurchase(state("pending", false, null));
        else if (code == BillingClient.BillingResponseCode.USER_CANCELED) finishPurchase(state("cancelled", false, null));
        else finishPurchase(state("error", false, r.getDebugMessage()));
    }

    /** Mandatory: Google Play refunds a purchase that is not acknowledged within 3 days. */
    private void acknowledge(Purchase p) {
        if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED || p.isAcknowledged()) return;
        client.acknowledgePurchase(
            AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(),
            r -> { /* a failed acknowledge is retried by the next restorePurchases() (on every launch and resume) */ });
    }

    private void finishPurchase(JSObject result) {
        PluginCall c = purchaseCall;
        purchaseCall = null;
        purchaseProduct = null;
        if (c != null) c.resolve(result);
    }

    private JSObject state(String s, boolean owned, String why) {
        JSObject o = new JSObject();
        o.put("state", s);
        o.put("owned", owned);
        if (why != null) o.put("message", why);
        return o;
    }

    private JSObject fail(String why) {
        JSObject o = new JSObject();
        o.put("ok", false);
        o.put("owned", false);
        o.put("message", why == null ? "" : why);
        return o;
    }
}
