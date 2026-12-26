package com.kedar.store

import android.content.Context

/**
 * Trusted legitimate repositories only.
 * Google Play Store is NOT redistributed or emulated — only detected if genuinely present on the host OS.
 */
object TrustedRepositories {

    const val FDROID_ID = "fdroid-official"
    const val GOOGLE_PLAY_PACKAGE = "com.android.vending"

    val CONFIGURED: List<StoreRepositoryConfig> = listOf(
        StoreRepositoryConfig(
            id = FDROID_ID,
            name = "F-Droid Official Repository",
            baseUrl = "https://f-droid.org/repo",
            indexUrl = "https://f-droid.org/repo/index-v1.json",
            licenseNote = "Free & Open Source Software (FOSS) verified by F-Droid build servers.",
            enabledByDefault = true
        )
    )

    fun isAllowedHttpsUrl(url: String): Boolean {
        val trimmed = url.trim()
        if (!trimmed.startsWith("https://", ignoreCase = true)) return false
        return CONFIGURED.any { repo ->
            trimmed.startsWith(repo.baseUrl + "/", ignoreCase = true) ||
                trimmed.equals(repo.indexUrl, ignoreCase = true)
        }
    }

    fun isGooglePlayInstalled(context: Context): Boolean {
        return try {
            context.packageManager.getPackageInfo(GOOGLE_PLAY_PACKAGE, 0)
            true
        } catch (_: Exception) {
            false
        }
    }
}
