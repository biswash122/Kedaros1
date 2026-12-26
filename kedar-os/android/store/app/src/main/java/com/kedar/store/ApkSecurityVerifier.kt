package com.kedar.store

import android.content.Context
import android.content.pm.PackageInfo
import android.content.pm.PackageManager
import android.os.Build
import java.io.File
import java.io.FileInputStream
import java.security.MessageDigest

data class VerificationOutcome(
    val ok: Boolean,
    val message: String,
    val archivePermissions: List<String> = emptyList()
)

object ApkSecurityVerifier {

    fun computeSha256(file: File): String {
        val digest = MessageDigest.getInstance("SHA-256")
        val buf = ByteArray(16 * 1024)
        FileInputStream(file).use { input ->
            while (true) {
                val read = input.read(buf)
                if (read <= 0) break
                digest.update(buf, 0, read)
            }
        }
        return digest.digest().joinToString("") { "%02x".format(it) }
    }

    @Suppress("DEPRECATION")
    fun verifyApkForInstall(context: Context, apkFile: File, expected: StoreApp): VerificationOutcome {
        if (!apkFile.exists() || apkFile.length() <= 0L) {
            return VerificationOutcome(false, "Downloaded APK file is missing or empty.")
        }

        // 1. Verify exact SHA-256 integrity against trusted repository metadata
        val actualHash = try {
            computeSha256(apkFile)
        } catch (e: Exception) {
            return VerificationOutcome(false, "Failed to compute SHA-256: ${e.message}")
        }
        if (!actualHash.equals(expected.sha256, ignoreCase = true)) {
            return VerificationOutcome(
                false,
                "SHA-256 mismatch! Refusing to install tampered or corrupted APK."
            )
        }

        // 2. Parse APK metadata and signing certificates using Android PackageManager
        val pm = context.packageManager
        val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            PackageManager.GET_SIGNING_CERTIFICATES or PackageManager.GET_PERMISSIONS
        } else {
            PackageManager.GET_SIGNATURES or PackageManager.GET_PERMISSIONS
        }

        val archiveInfo: PackageInfo = pm.getPackageArchiveInfo(apkFile.absolutePath, flags)
            ?: return VerificationOutcome(false, "Invalid APK archive; PackageManager could not read manifest.")

        // 3. Verify package identity matches repository listing
        if (archiveInfo.packageName != expected.packageName) {
            return VerificationOutcome(
                false,
                "Package identity mismatch (expected ${expected.packageName}, got ${archiveInfo.packageName})."
            )
        }

        // 4. Verify signing certificate consistency on updates
        val archiveSigs = extractCertSha256Set(archiveInfo)
        if (archiveSigs.isEmpty()) {
            return VerificationOutcome(false, "APK has no valid signing certificate.")
        }

        val installedInfo = try {
            pm.getPackageInfo(expected.packageName, flags)
        } catch (_: Exception) {
            null
        }
        if (installedInfo != null) {
            val installedSigs = extractCertSha256Set(installedInfo)
            if (installedSigs.isNotEmpty() && installedSigs.intersect(archiveSigs).isEmpty()) {
                return VerificationOutcome(
                    false,
                    "Update signature does NOT match the currently installed app. Refusing unsafe update."
                )
            }
        }

        val perms = archiveInfo.requestedPermissions?.toList() ?: expected.permissions
        return VerificationOutcome(
            ok = true,
            message = "Verified SHA-256, package identity (${archiveInfo.packageName}), and signing certificate.",
            archivePermissions = perms
        )
    }

    @Suppress("DEPRECATION")
    private fun extractCertSha256Set(info: PackageInfo): Set<String> {
        val sigs = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            val signingInfo = info.signingInfo ?: return emptySet()
            if (signingInfo.hasMultipleSigners()) signingInfo.apkContentsSigners else signingInfo.signingCertificateHistory
        } else {
            info.signatures
        } ?: return emptySet()

        val md = MessageDigest.getInstance("SHA-256")
        return sigs.map { sig ->
            md.reset()
            md.digest(sig.toByteArray()).joinToString("") { "%02x".format(it) }
        }.toSet()
    }
}
