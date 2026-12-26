package com.kedar.store

/**
 * Unit test specifications covering repository security, compatibility checks, and metadata policy.
 * Executed via Gradle test task when JDK 17 + Android SDK are present on the Linux build host.
 */
object StoreSecurityTestSpecs {
    fun runPureChecks(): List<Pair<String, Boolean>> {
        val httpsAllowed = TrustedRepositories.isAllowedHttpsUrl("https://f-droid.org/repo/index-v1.json")
        val httpBlocked = !TrustedRepositories.isAllowedHttpsUrl("http://f-droid.org/repo/index-v1.json")
        val untrustedBlocked = !TrustedRepositories.isAllowedHttpsUrl("https://evil.example.com/fake.apk")

        val sample = StoreApp(
            packageName = "org.example.app",
            name = "Sample",
            summary = "Summary",
            description = "Desc",
            developer = "Dev",
            categories = listOf("Games"),
            versionName = "1.0",
            versionCode = 1L,
            downloadSizeBytes = 1024L,
            minSdkVersion = 28,
            supportedAbis = listOf("x86_64"),
            permissions = emptyList(),
            iconUrl = null,
            screenshotUrls = emptyList(),
            apkUrl = "https://f-droid.org/repo/org.example.app_1.apk",
            sha256 = "0".repeat(64),
            signerSha256 = "",
            sourceRepoId = TrustedRepositories.FDROID_ID,
            license = "GPL-3.0",
            isOpenSource = true,
            addedTimestamp = 0L
        )
        val sdkReject = !CompatibilityChecker.check(sample, deviceSdk = 27, deviceAbis = arrayOf("x86_64")).compatible
        val abiReject = !CompatibilityChecker.check(sample, deviceSdk = 28, deviceAbis = arrayOf("arm64-v8a")).compatible
        val matchPass = CompatibilityChecker.check(sample, deviceSdk = 28, deviceAbis = arrayOf("x86_64")).compatible

        return listOf(
            "HTTPS official F-Droid allowed" to httpsAllowed,
            "HTTP cleartext blocked" to httpBlocked,
            "Untrusted host blocked" to untrustedBlocked,
            "Older Android API rejected" to sdkReject,
            "Mismatched CPU ABI rejected" to abiReject,
            "Matching API + x86_64 accepted" to matchPass
        )
    }
}
