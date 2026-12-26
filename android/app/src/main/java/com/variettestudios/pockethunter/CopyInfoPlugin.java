package com.variettestudios.pockethunter;

import android.content.Context;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.content.pm.SigningInfo;
import android.os.Build;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.security.MessageDigest;
import java.util.LinkedHashSet;
import java.util.Set;

/**
 * What this installed copy of the app is: the SHA-1 of each certificate it's signed with (Google Play signs its copies
 * with its own keys, so they differ from a copy installed any other way), where it was installed from, and its version.
 * Google and Apple sign-in only work in copies whose certificates Firebase knows, so a sign-in that fails shows it
 * (src/ui/signInReport.ts).
 */
@CapacitorPlugin(name = "CopyInfo")
public class CopyInfoPlugin extends Plugin {

  @PluginMethod
  public void get(PluginCall call) {
    try {
      Context context = getContext();
      PackageManager pm = context.getPackageManager();
      String name = context.getPackageName();
      Set<String> sha1 = new LinkedHashSet<>();
      // The old way of asking, first: it's the one the sign-in libraries use, and in an app whose key has changed it
      // answers with the oldest key. Google Play signs with three (Android 17's pair, a regular and a post-quantum one,
      // and the regular one older Androids check), so the ones asked for below needn't include it.
      add(sha1, pm.getPackageInfo(name, PackageManager.GET_SIGNATURES).signatures);
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
        SigningInfo signing = pm.getPackageInfo(name, PackageManager.GET_SIGNING_CERTIFICATES).signingInfo;
        if (signing != null) {
          add(sha1, signing.getApkContentsSigners());
          add(sha1, signing.getSigningCertificateHistory());
        }
      }
      String from = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R ? pm.getInstallSourceInfo(name).getInstallingPackageName() : pm.getInstallerPackageName(name);
      PackageInfo info = pm.getPackageInfo(name, 0);
      JSObject result = new JSObject();
      result.put("sha1", new JSArray(sha1));
      result.put("from", from == null ? "" : from);
      result.put("version", info.versionName);
      result.put("build", info.versionCode);
      call.resolve(result);
    } catch (Exception e) {
      call.reject(e.getMessage());
    }
  }

  private static void add(Set<String> out, Signature[] certificates) throws Exception {
    if (certificates == null) return;
    for (Signature certificate : certificates) {
      StringBuilder hex = new StringBuilder();
      for (byte b : MessageDigest.getInstance("SHA-1").digest(certificate.toByteArray())) hex.append(String.format("%02X", b));
      out.add(hex.toString());
    }
  }
}
