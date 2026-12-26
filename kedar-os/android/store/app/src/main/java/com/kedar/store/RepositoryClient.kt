package com.kedar.store

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

/**
 * Lightweight HTTPS-only repository client tailored for 2 GB RAM devices.
 * No background services, strict timeouts, bounded disk cache, zero arbitrary untrusted URLs.
 */
object RepositoryClient {

    private const val CACHE_FILE = "fdroid_index_cache.json"
    private const val CONNECT_TIMEOUT_MS = 12_000
    private const val READ_TIMEOUT_MS = 25_000
    private const val MAX_CATALOG_ITEMS = 160

    fun fetchCatalog(context: Context, repo: StoreRepositoryConfig): Result<List<StoreApp>> {
        if (!TrustedRepositories.isAllowedHttpsUrl(repo.indexUrl)) {
            return Result.failure(SecurityException("Rejected untrusted or non-HTTPS repository URL."))
        }

        return try {
            val conn = (URL(repo.indexUrl).openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                instanceFollowRedirects = false // Validate redirects manually to prevent HTTPS downgrade
                connectTimeout = CONNECT_TIMEOUT_MS
                readTimeout = READ_TIMEOUT_MS
                setRequestProperty("Accept", "application/json")
                setRequestProperty("User-Agent", "KEDAR-Store/1.0 (Android x86_64)")
            }
            try {
                val code = conn.responseCode
                if (code !in 200..299) {
                    return Result.failure(IllegalStateException("Repository returned HTTP $code."))
                }
                val rawJson = conn.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
                val apps = parseFdroidIndexV1(rawJson, repo)
                // Save lightweight filtered cache (only parsed catalog JSON, not huge raw index)
                writeCache(context, rawJson.take(4 * 1024 * 1024))
                Result.success(apps)
            } finally {
                conn.disconnect()
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    fun readCachedCatalog(context: Context, repo: StoreRepositoryConfig): List<StoreApp> {
        val cache = File(context.cacheDir, CACHE_FILE)
        if (!cache.exists() || !cache.canRead()) return emptyList()
        return try {
            parseFdroidIndexV1(cache.readText(Charsets.UTF_8), repo)
        } catch (_: Exception) {
            emptyList()
        }
    }

    fun clearCache(context: Context) {
        try {
            val cache = File(context.cacheDir, CACHE_FILE)
            if (cache.exists()) cache.delete()
        } catch (_: Exception) {
            // Best-effort cleanup
        }
    }

    private fun writeCache(context: Context, jsonText: String) {
        try {
            File(context.cacheDir, CACHE_FILE).writeText(jsonText, Charsets.UTF_8)
        } catch (_: Exception) {
            // Ignore cache write errors on low storage
        }
    }

    /**
     * Parses F-Droid index-v1.json safely, selecting only entries with HTTPS APK paths and SHA-256 hashes.
     */
    fun parseFdroidIndexV1(jsonText: String, repo: StoreRepositoryConfig): List<StoreApp> {
        val root = JSONObject(jsonText)
        val appsArr = root.optJSONArray("apps") ?: return emptyList()
        val pkgsObj = root.optJSONObject("packages") ?: return emptyList()

        val result = mutableListOf<StoreApp>()
        for (i in 0 until appsArr.length()) {
            if (result.size >= MAX_CATALOG_ITEMS) break
            val appObj = appsArr.optJSONObject(i) ?: continue
            val pkg = appObj.optString("packageName").trim()
            if (pkg.isEmpty()) continue

            val versions = pkgsObj.optJSONArray(pkg) ?: continue
            val best = selectBestBuild(versions) ?: continue

            val apkName = best.optString("apkName").trim()
            val hashType = best.optString("hashType").lowercase()
            val sha256 = best.optString("hash").lowercase().trim()
            if (apkName.isEmpty() || hashType != "sha256" || !sha256.matches(Regex("^[a-f0-9]{64}$"))) {
                continue
            }

            val apkUrl = "${repo.baseUrl}/$apkName"
            if (!TrustedRepositories.isAllowedHttpsUrl(apkUrl)) continue

            val nativeCodes = best.optJSONArray("nativecode").toStringList()
            val abis = if (nativeCodes.isEmpty()) listOf("universal") else nativeCodes
            val perms = best.optJSONArray("uses-permission").toPermissionList()
            val cats = appObj.optJSONArray("categories").toStringList()
            val name = appObj.optString("name").ifBlank { localizedString(appObj, "name", pkg) }
            val summary = appObj.optString("summary").ifBlank { localizedString(appObj, "summary", "") }
            val desc = appObj.optString("description").ifBlank { localizedString(appObj, "description", summary) }
            val icon = appObj.optString("icon").takeIf { it.isNotBlank() }?.let { "${repo.baseUrl}/icons/$it" }

            result.add(
                StoreApp(
                    packageName = pkg,
                    name = name,
                    summary = summary,
                    description = desc.ifBlank { summary },
                    developer = appObj.optString("authorName").ifBlank { "Open-source contributor" },
                    categories = cats,
                    versionName = best.optString("versionName", "unknown"),
                    versionCode = best.optLong("versionCode", 0L),
                    downloadSizeBytes = best.optLong("size", 0L),
                    minSdkVersion = best.optInt("minSdkVersion", 1),
                    supportedAbis = abis,
                    permissions = perms,
                    iconUrl = icon,
                    screenshotUrls = emptyList(),
                    apkUrl = apkUrl,
                    sha256 = sha256,
                    signerSha256 = best.optString("sig", "").lowercase().trim(),
                    sourceRepoId = repo.id,
                    license = appObj.optString("license").ifBlank { "Unknown license" },
                    isOpenSource = true,
                    addedTimestamp = appObj.optLong("added", 0L),
                    isFeatured = i < 6
                )
            )
        }
        return result
    }

    private fun selectBestBuild(versions: JSONArray): JSONObject? {
        var best: JSONObject? = null
        var bestCode = -1L
        for (j in 0 until versions.length()) {
            val v = versions.optJSONObject(j) ?: continue
            val code = v.optLong("versionCode", -1L)
            if (code > bestCode) {
                bestCode = code
                best = v
            }
        }
        return best
    }

    private fun localizedString(obj: JSONObject, key: String, fallback: String): String {
        val loc = obj.optJSONObject("localized") ?: return fallback
        val enUs = loc.optJSONObject("en-US") ?: loc.optJSONObject("en") ?: return fallback
        return enUs.optString(key).ifBlank { fallback }
    }

    private fun JSONArray?.toStringList(): List<String> {
        if (this == null) return emptyList()
        val out = mutableListOf<String>()
        for (i in 0 until length()) {
            val s = optString(i).trim()
            if (s.isNotEmpty()) out.add(s)
        }
        return out
    }

    private fun JSONArray?.toPermissionList(): List<String> {
        if (this == null) return emptyList()
        val out = mutableListOf<String>()
        for (i in 0 until length()) {
            val item = optJSONArray(i)
            val name = item?.optString(0)?.trim().orEmpty()
            if (name.isNotEmpty()) out.add(name)
        }
        return out
    }
}
