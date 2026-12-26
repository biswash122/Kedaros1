package com.kedar.store

enum class StoreSection(val label: String) {
    FEATURED("Featured"),
    POPULAR("Popular"),
    NEW_APPS("New"),
    GAMES("Games"),
    PRODUCTIVITY("Productivity"),
    EDUCATION("Education"),
    TOOLS("Tools"),
    UTILITIES("Utilities"),
    OPEN_SOURCE("Open-source"),
    INSTALLED("Installed"),
    UPDATES("Updates")
}

data class StoreRepositoryConfig(
    val id: String,
    val name: String,
    val baseUrl: String,
    val indexUrl: String,
    val licenseNote: String,
    val enabledByDefault: Boolean
)

data class StoreApp(
    val packageName: String,
    val name: String,
    val summary: String,
    val description: String,
    val developer: String,
    val categories: List<String>,
    val versionName: String,
    val versionCode: Long,
    val downloadSizeBytes: Long,
    val minSdkVersion: Int,
    val supportedAbis: List<String>,
    val permissions: List<String>,
    val iconUrl: String?,
    val screenshotUrls: List<String>,
    val apkUrl: String,
    val sha256: String,
    val signerSha256: String,
    val sourceRepoId: String,
    val license: String,
    val isOpenSource: Boolean,
    val addedTimestamp: Long,
    val isFeatured: Boolean = false
)

data class InstalledAppInfo(
    val packageName: String,
    val name: String,
    val versionName: String,
    val versionCode: Long,
    val apkSizeBytes: Long,
    val isSystemApp: Boolean,
    val availableUpdate: StoreApp? = null
)

data class CompatibilityResult(
    val compatible: Boolean,
    val summary: String,
    val testingNote: String
)
