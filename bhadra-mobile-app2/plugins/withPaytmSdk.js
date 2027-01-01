const fs = require('node:fs');
const path = require('node:path');
const { withAndroidManifest, withDangerousMod } = require('expo/config-plugins');

function patchPaytmLibrary(projectRoot) {
  const pkgRoot = path.join(projectRoot, 'node_modules', 'paytmpayments-allinone-react-native', 'android');
  if (!fs.existsSync(pkgRoot)) return;

  const gradlePath = path.join(pkgRoot, 'build.gradle');
  if (fs.existsSync(gradlePath)) {
    let gradle = fs.readFileSync(gradlePath, 'utf8');
    if (!gradle.includes('namespace ')) {
      gradle = gradle.replace(/android\s*\{/, 'android {\n  namespace "com.paytmpaymentsallinone"');
    }
    gradle = gradle.replace(/JavaVersion\.VERSION_1_8/g, 'JavaVersion.VERSION_17');
    if (!gradle.includes('kotlinOptions')) {
      gradle = gradle.replace(
        /compileOptions\s*\{[\s\S]*?\}/,
        match => `${match}\n  kotlinOptions {\n    jvmTarget = "17"\n  }`
      );
    }
    fs.writeFileSync(gradlePath, gradle, 'utf8');
  }

  const manifestPath = path.join(pkgRoot, 'src', 'main', 'AndroidManifest.xml');
  if (fs.existsSync(manifestPath)) {
    const manifest = fs.readFileSync(manifestPath, 'utf8')
      .replace(/\s+package="com\.paytmpaymentsallinone"/g, '');
    fs.writeFileSync(manifestPath, manifest, 'utf8');
  }

  const ktPath = path.join(
    pkgRoot, 'src', 'main', 'java', 'com', 'paytmpaymentsallinone', 'AllInOneSDKManagerModule.kt'
  );
  if (fs.existsSync(ktPath)) {
    const fixedKt = `package com.paytmpaymentsallinone

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.text.TextUtils
import com.facebook.react.bridge.*
import com.paytm.pgsdk.PaytmOrder
import com.paytm.pgsdk.PaytmPaymentTransactionCallback
import com.paytm.pgsdk.TransactionManager
import org.json.JSONException
import org.json.JSONObject

class AllInOneSDKManagerModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext), ActivityEventListener {
  private val REQ_CODE = 410
  private val ERROR_CODE = "0"
  private var pendingPromise: Promise? = null

  init {
    reactContext.addActivityEventListener(this)
  }

  override fun getName(): String {
    return "AllInOneSDKManager"
  }

  @Synchronized
  private fun resolveOnce(data: WritableMap) {
    val call = pendingPromise ?: return
    pendingPromise = null
    try {
      call.resolve(data)
    } catch (e: JSONException) {
      call.reject(ERROR_CODE, e.message ?: "Response error")
    }
  }

  @Synchronized
  private fun rejectOnce(message: String) {
    val call = pendingPromise ?: return
    pendingPromise = null
    call.reject(ERROR_CODE, message)
  }

  @ReactMethod
  fun startTransaction(
    orderId: String?,
    mid: String?,
    txnToken: String?,
    amount: String?,
    callbackUrl: String,
    isStaging: Boolean,
    restrictAppInvoke: Boolean,
    urlScheme: String,
    call: Promise
  ) {
    if (TextUtils.isEmpty(orderId) || TextUtils.isEmpty(mid) || TextUtils.isEmpty(txnToken) || TextUtils.isEmpty(amount)) {
      call.reject(ERROR_CODE, if (TextUtils.isEmpty(txnToken)) "txnToken error" else "Missing payment parameters")
      return
    }

    val activity = reactApplicationContext.currentActivity
    if (activity == null) {
      call.reject(ERROR_CODE, "No active Android activity available for payment")
      return
    }

    pendingPromise = call
    val host = if (isStaging) "https://securestage.paytmpayments.com/" else "https://secure.paytmpayments.com/"
    val callbackUri = if (callbackUrl.trim().isEmpty()) {
      host + "theia/paytmCallback?ORDER_ID=" + orderId
    } else {
      callbackUrl
    }

    val paytmOrder = PaytmOrder(orderId, mid, txnToken, amount, callbackUri)
    val transactionManager = TransactionManager(paytmOrder, object : PaytmPaymentTransactionCallback {
      override fun onTransactionResponse(bundle: Bundle?) {
        if (bundle?.getString("STATUS") == "TXN_SUCCESS") {
          resolveOnce(getData(bundle))
        } else {
          rejectOnce(bundle?.getString("RESPMSG") ?: "Transaction did not succeed")
        }
      }

      override fun networkNotAvailable() {
        rejectOnce("networkNotAvailable")
      }

      override fun onErrorProceed(s: String?) {
        rejectOnce(s ?: "onErrorProceed")
      }

      override fun clientAuthenticationFailed(s: String?) {
        rejectOnce(s ?: "clientAuthenticationFailed")
      }

      override fun someUIErrorOccurred(s: String?) {
        rejectOnce(s ?: "someUIErrorOccurred")
      }

      override fun onErrorLoadingWebPage(iniErrorCode: Int, inErrorMessage: String?, inFailingUrl: String?) {
        rejectOnce(inErrorMessage ?: "onErrorLoadingWebPage")
      }

      override fun onBackPressedCancelTransaction() {
        rejectOnce("onBackPressedCancelTransaction")
      }

      override fun onTransactionCancel(s: String?, bundle: Bundle?) {
        if (bundle != null && bundle.getString("STATUS") == "TXN_SUCCESS") {
          resolveOnce(getData(bundle))
        } else {
          rejectOnce(bundle?.getString("RESPMSG") ?: s ?: "onTransactionCancel")
        }
      }
    })
    transactionManager.callingBridge = "ReactNative"
    if (restrictAppInvoke) {
      transactionManager.setAppInvokeEnabled(false)
    }
    transactionManager.setShowPaymentUrl(host + "theia/api/v1/showPaymentPage")
    transactionManager.startTransaction(activity, REQ_CODE)
  }

  override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
    if (requestCode == REQ_CODE) {
      if (data != null) {
        val message: String = data.getStringExtra("nativeSdkForMerchantMessage") ?: ""
        val response: String = data.getStringExtra("response") ?: ""
        handleResponse(response, message)
      } else {
        rejectOnce("Transaction cancelled")
      }
    }
  }

  override fun onNewIntent(intent: Intent) {}

  private fun handleResponse(response: String, errorMsg: String) {
    when {
      response.isNotEmpty() -> {
        try {
          val resultJson = JSONObject(response)
          if (resultJson.optString("STATUS") == "TXN_SUCCESS") {
            resolveOnce(getData(resultJson))
          } else {
            rejectOnce(resultJson.optString("RESPMSG", "Transaction did not succeed"))
          }
        } catch (e: Exception) {
          rejectOnce(e.message ?: "Response format error")
        }
      }
      errorMsg.isNotEmpty() -> rejectOnce(errorMsg)
      else -> rejectOnce("Transaction did not complete")
    }
  }

  private fun getData(bundle: Bundle): WritableMap {
    val data = Arguments.createMap()
    for (key in bundle.keySet()) {
      data.putString(key, bundle.getString(key, ""))
    }
    return data
  }

  private fun getData(json: JSONObject): WritableMap {
    val data = Arguments.createMap()
    for (key in json.keys()) {
      data.putString(key, json.optString(key, ""))
    }
    return data
  }
}
`;
    fs.writeFileSync(ktPath, fixedKt, 'utf8');
  }
}

module.exports = function withPaytmSdk(config) {
  config = withAndroidManifest(config, modConfig => {
    const manifest = modConfig.modResults.manifest;
    manifest.queries = manifest.queries || [];
    const hasPaytmQuery = manifest.queries.some(q =>
      Array.isArray(q.package) && q.package.some(p => p?.$?.['android:name'] === 'net.one97.paytm')
    );
    if (!hasPaytmQuery) {
      manifest.queries.push({
        package: [{ $: { 'android:name': 'net.one97.paytm' } }],
      });
    }
    manifest.queries.push({
      intent: [{
        action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
        data: [{ $: { 'android:scheme': 'upi' } }],
      }],
      package: [
        { $: { 'android:name': 'com.google.android.apps.nbu.paisa.user' } },
        { $: { 'android:name': 'com.phonepe.app' } },
        { $: { 'android:name': 'in.org.npci.upiapp' } },
      ],
    });
    return modConfig;
  });

  config = withDangerousMod(config, [
    'android',
    async modConfig => {
      patchPaytmLibrary(modConfig.modRequest.projectRoot);
      return modConfig;
    },
  ]);

  return config;
};
