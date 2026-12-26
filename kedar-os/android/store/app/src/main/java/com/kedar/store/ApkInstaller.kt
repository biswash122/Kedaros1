package com.kedar.store

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.os.Build
import android.widget.Toast
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL

object ApkInstaller {

    const val ACTION_INSTALL_COMMIT = "com.kedar.store.ACTION_INSTALL_COMMIT"
    const val ACTION_INSTALL_FEEDBACK = "com.kedar.store.ACTION_INSTALL_FEEDBACK"
    const val EXTRA_STATUS_MESSAGE = "status_message"

    /**
     * Downloads APK over HTTPS only (no cleartext fallback, no untrusted hosts).
     */
    fun downloadApk(
        context: Context,
        app: StoreApp,
        onProgress: (percent: Int) -> Unit
    ): Result<File> {
        if (!TrustedRepositories.isAllowedHttpsUrl(app.apkUrl)) {
            return Result.failure(SecurityException("Download blocked: URL is not from a trusted HTTPS repository."))
        }

        val dir = File(context.cacheDir, "downloads").apply { mkdirs() }
        val safeName = app.packageName.replace(Regex("[^a-zA-Z0-9._-]"), "_") + ".apk"
        val outFile = File(dir, safeName)

        return try {
            val conn = (URL(app.apkUrl).openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                instanceFollowRedirects = false
                connectTimeout = 15_000
                readTimeout = 45_000
                setRequestProperty("User-Agent", "KEDAR-Store/1.0 (Android x86_64)")
            }
            try {
                val code = conn.responseCode
                if (code !in 200..299) {
                    return Result.failure(IllegalStateException("Download failed with HTTP $code."))
                }
                val total = conn.contentLengthLong.coerceAtLeast(app.downloadSizeBytes)
                var copied = 0L
                val buf = ByteArray(16 * 1024)
                conn.inputStream.use { input ->
                    FileOutputStream(outFile).use { output ->
                        while (true) {
                            val read = input.read(buf)
                            if (read <= 0) break
                            output.write(buf, 0, read)
                            copied += read
                            if (total > 0L) {
                                onProgress(((copied * 100L) / total).toInt().coerceIn(0, 100))
                            }
                        }
                    }
                }
                onProgress(100)
                Result.success(outFile)
            } finally {
                conn.disconnect()
            }
        } catch (e: Exception) {
            if (outFile.exists()) outFile.delete()
            Result.failure(e)
        }
    }

    /**
     * Uses Android's official PackageInstaller session API.
     * Never silently installs — Android displays the system user confirmation dialog.
     */
    fun commitSession(context: Context, apkFile: File, expectedPackage: String): Result<Unit> {
        return try {
            val installer = context.packageManager.packageInstaller
            val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL).apply {
                setAppPackageName(expectedPackage)
                setSize(apkFile.length())
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_REQUIRED)
                }
            }

            val sessionId = installer.createSession(params)
            val session = installer.openSession(sessionId)
            session.use { s ->
                FileInputStream(apkFile).use { input ->
                    s.openWrite("kedar_package", 0, apkFile.length()).use { output ->
                        input.copyTo(output, 16 * 1024)
                        s.fsync(output)
                    }
                }
                val callbackIntent = Intent(context, InstallResultReceiver::class.java).apply {
                    action = ACTION_INSTALL_COMMIT
                    putExtra("expected_pkg", expectedPackage)
                }
                val piFlags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_MUTABLE
                } else {
                    PendingIntent.FLAG_UPDATE_CURRENT
                }
                val pendingIntent = PendingIntent.getBroadcast(context, sessionId, callbackIntent, piFlags)
                s.commit(pendingIntent.intentSender)
            }
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}

class InstallResultReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE)
        val msg = intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE).orEmpty()

        when (status) {
            PackageInstaller.STATUS_PENDING_USER_ACTION -> {
                @Suppress("DEPRECATION")
                val confirmIntent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    intent.getParcelableExtra(Intent.EXTRA_INTENT, Intent::class.java)
                } else {
                    intent.getParcelableExtra(Intent.EXTRA_INTENT)
                }
                if (confirmIntent != null) {
                    confirmIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    context.startActivity(confirmIntent)
                }
            }
            PackageInstaller.STATUS_SUCCESS -> {
                Toast.makeText(context, "Installation completed.", Toast.LENGTH_SHORT).show()
                broadcastFeedback(context, "Installation succeeded.")
            }
            PackageInstaller.STATUS_FAILURE_ABORTED -> {
                broadcastFeedback(context, "Installation cancelled by user.")
            }
            else -> {
                val detail = msg.ifBlank { "PackageInstaller status $status" }
                Toast.makeText(context, "Install failed: $detail", Toast.LENGTH_LONG).show()
                broadcastFeedback(context, "Install failed: $detail")
            }
        }
    }

    private fun broadcastFeedback(context: Context, message: String) {
        val fb = Intent(ApkInstaller.ACTION_INSTALL_FEEDBACK).apply {
            setPackage(context.packageName)
            putExtra(ApkInstaller.EXTRA_STATUS_MESSAGE, message)
        }
        context.sendBroadcast(fb)
    }
}
