package com.kedar.store

import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.Settings
import java.io.File

object InstalledAppsManager {

    fun listInstalled(context: Context, catalog: List<StoreApp>): List<InstalledAppInfo> {
        val pm = context.packageManager
        val catalogByPkg = catalog.associateBy { it.packageName }

        val packages = try {
            pm.getInstalledPackages(0)
        } catch (_: Exception) {
            return emptyList()
        }

        val out = mutableListOf<InstalledAppInfo>()
        for (pi in packages) {
            val appInfo = pi.applicationInfo ?: continue
            val isSys = (appInfo.flags and ApplicationInfo.FLAG_SYSTEM) != 0
            val launchable = pm.getLaunchIntentForPackage(pi.packageName) != null
            if (!launchable && isSys) continue

            val label = try {
                appInfo.loadLabel(pm).toString()
            } catch (_: Exception) {
                pi.packageName
            }
            @Suppress("DEPRECATION")
            val versionCode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                pi.longVersionCode
            } else {
                pi.versionCode.toLong()
            }
            val apkBytes = try {
                val src = appInfo.sourceDir
                if (!src.isNullOrBlank()) File(src).length() else 0L
            } catch (_: Exception) {
                0L
            }
            val catalogEntry = catalogByPkg[pi.packageName]
            val update = if (catalogEntry != null && catalogEntry.versionCode > versionCode) {
                catalogEntry
            } else {
                null
            }

            out.add(
                InstalledAppInfo(
                    packageName = pi.packageName,
                    name = label,
                    versionName = pi.versionName ?: "unknown",
                    versionCode = versionCode,
                    apkSizeBytes = apkBytes,
                    isSystemApp = isSys,
                    availableUpdate = update
                )
            )
        }

        return out.sortedBy { it.name.lowercase() }
    }

    fun openAppSettings(context: Context, packageName: String) {
        val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
            data = Uri.fromParts("package", packageName, null)
        }
        try {
            context.startActivity(intent)
        } catch (_: Exception) {
            // Safe fallback ignored if settings handler unavailable
        }
    }

    fun requestUninstall(context: Context, packageName: String) {
        val intent = Intent(Intent.ACTION_DELETE).apply {
            data = Uri.fromParts("package", packageName, null)
        }
        try {
            context.startActivity(intent)
        } catch (_: Exception) {
            openAppSettings(context, packageName)
        }
    }
}
