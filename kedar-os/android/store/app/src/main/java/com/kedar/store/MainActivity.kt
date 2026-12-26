package com.kedar.store

import android.app.Activity
import android.app.AlertDialog
import android.content.BroadcastReceiver
import android.content.ComponentCallbacks2
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.Build
import android.os.Bundle
import android.text.Editable
import android.text.TextWatcher
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

/**
 * KEDAR STORE (com.kedar.store)
 * Lightweight native Android marketplace backed by the official F-Droid HTTPS repository.
 * Tailored for 1366x768 displays, mouse/keyboard/touch, and 2 GB RAM (zero background daemons).
 */
class MainActivity : Activity() {

    private lateinit var tvHeaderStatus: TextView
    private lateinit var etSearch: EditText
    private lateinit var sectionNav: LinearLayout
    private lateinit var listContainer: LinearLayout
    private lateinit var detailTitle: TextView
    private lateinit var detailMeta: TextView
    private lateinit var detailDesc: TextView
    private lateinit var detailCompat: TextView
    private lateinit var detailPerms: TextView
    private lateinit var progressDownload: ProgressBar
    private lateinit var btnPrimaryAction: Button
    private lateinit var btnOpenSettings: Button
    private lateinit var btnUninstall: Button

    private val worker: ExecutorService = Executors.newSingleThreadExecutor()
    private var activeSection: StoreSection = StoreSection.FEATURED
    private var catalog: List<StoreApp> = emptyList()
    private var installed: List<InstalledAppInfo> = emptyList()
    private var selectedApp: StoreApp? = null
    private var selectedInstalled: InstalledAppInfo? = null
    private var busyDownloading = false

    private val feedbackReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent) {
            val msg = intent.getStringExtra(ApkInstaller.EXTRA_STATUS_MESSAGE) ?: return
            tvHeaderStatus.text = msg
            refreshInstalled()
            renderList()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_store)

        tvHeaderStatus = findViewById(R.id.tv_header_status)
        etSearch = findViewById(R.id.et_search)
        sectionNav = findViewById(R.id.section_nav)
        listContainer = findViewById(R.id.list_container)
        detailTitle = findViewById(R.id.detail_title)
        detailMeta = findViewById(R.id.detail_meta)
        detailDesc = findViewById(R.id.detail_desc)
        detailCompat = findViewById(R.id.detail_compat)
        detailPerms = findViewById(R.id.detail_perms)
        progressDownload = findViewById(R.id.progress_download)
        btnPrimaryAction = findViewById(R.id.btn_primary_action)
        btnOpenSettings = findViewById(R.id.btn_open_settings)
        btnUninstall = findViewById(R.id.btn_uninstall)

        findViewById<Button>(R.id.btn_sync).setOnClickListener { syncRepository() }
        findViewById<Button>(R.id.btn_gaming_center).setOnClickListener { launchGamingCenter() }

        etSearch.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) = renderList()
            override fun afterTextChanged(s: Editable?) = Unit
        })

        buildSectionNav()
        loadCachedOrEmpty()
        refreshInstalled()
        renderList()

        val playAvailable = TrustedRepositories.isGooglePlayInstalled(this)
        tvHeaderStatus.text = if (playAvailable) {
            "Source: F-Droid Official (HTTPS) | Google Play detected on host"
        } else {
            "Source: F-Droid Official (HTTPS) | Google Play not installed on this OS"
        }
    }

    override fun onStart() {
        super.onStart()
        val filter = IntentFilter(ApkInstaller.ACTION_INSTALL_FEEDBACK)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(feedbackReceiver, filter, Context.RECEIVER_NOT_EXPORTED)
        } else {
            registerReceiver(feedbackReceiver, filter)
        }
    }

    override fun onStop() {
        super.onStop()
        try {
            unregisterReceiver(feedbackReceiver)
        } catch (_: Exception) {
            // Already unregistered
        }
    }

    override fun onTrimMemory(level: Int) {
        super.onTrimMemory(level)
        if (level >= ComponentCallbacks2.TRIM_MEMORY_BACKGROUND) {
            // Keep memory footprint minimal on 2 GB RAM hardware
            catalog = emptyList()
        }
    }

    override fun onDestroy() {
        worker.shutdownNow()
        super.onDestroy()
    }

    private fun buildSectionNav() {
        sectionNav.removeAllViews()
        for (sec in StoreSection.values()) {
            val btn = Button(this).apply {
                text = sec.label
                isAllCaps = false
                setOnClickListener {
                    activeSection = sec
                    renderList()
                }
            }
            sectionNav.addView(btn)
        }
    }

    private fun loadCachedOrEmpty() {
        val repo = TrustedRepositories.CONFIGURED.first()
        catalog = RepositoryClient.readCachedCatalog(this, repo)
    }

    private fun refreshInstalled() {
        installed = InstalledAppsManager.listInstalled(this, catalog)
    }

    private fun syncRepository() {
        val repo = TrustedRepositories.CONFIGURED.first()
        tvHeaderStatus.text = "Syncing ${repo.name} over HTTPS..."
        worker.execute {
            val res = RepositoryClient.fetchCatalog(this, repo)
            runOnUiThread {
                res.onSuccess { apps ->
                    catalog = apps
                    refreshInstalled()
                    tvHeaderStatus.text = "Synced ${apps.size} verified open-source apps from F-Droid (HTTPS)."
                    renderList()
                }.onFailure { err ->
                    tvHeaderStatus.text = "Sync failed: ${err.message ?: "network error"} (no placeholder apps substituted)."
                }
            }
        }
    }

    private fun renderList() {
        listContainer.removeAllViews()
        val query = etSearch.text?.toString().orEmpty().trim().lowercase()

        if (activeSection == StoreSection.INSTALLED || activeSection == StoreSection.UPDATES) {
            val source = if (activeSection == StoreSection.UPDATES) {
                installed.filter { it.availableUpdate != null }
            } else {
                installed
            }
            val filtered = if (query.isEmpty()) source else source.filter {
                it.name.lowercase().contains(query) || it.packageName.lowercase().contains(query)
            }
            if (filtered.isEmpty()) {
                addEmptyRow(
                    if (activeSection == StoreSection.UPDATES) "No updates available from synced F-Droid catalog."
                    else "No matching installed apps."
                )
                return
            }
            for (info in filtered) {
                val btn = Button(this).apply {
                    val upd = if (info.availableUpdate != null) " [Update ${info.availableUpdate.versionName}]" else ""
                    text = "${info.name} (${info.versionName})$upd"
                    isAllCaps = false
                    setOnClickListener { showInstalledDetail(info) }
                }
                listContainer.addView(btn)
            }
            return
        }

        val sectionApps = when (activeSection) {
            StoreSection.FEATURED -> catalog.filter { it.isFeatured }.ifEmpty { catalog.take(12) }
            StoreSection.POPULAR -> catalog.take(24)
            StoreSection.NEW_APPS -> catalog.sortedByDescending { it.addedTimestamp }.take(24)
            StoreSection.GAMES -> catalog.filter { a -> a.categories.any { it.contains("Game", ignoreCase = true) } }
            StoreSection.PRODUCTIVITY -> catalog.filter { a -> a.categories.any { it.contains("Office", true) || it.contains("Writing", true) || it.contains("Time", true) } }
            StoreSection.EDUCATION -> catalog.filter { a -> a.categories.any { it.contains("Education", true) || it.contains("Science", true) || it.contains("Reading", true) } }
            StoreSection.TOOLS -> catalog.filter { a -> a.categories.any { it.contains("System", true) || it.contains("Development", true) } }
            StoreSection.UTILITIES -> catalog.filter { a -> a.categories.any { it.contains("Navigation", true) || it.contains("Connectivity", true) || it.contains("Security", true) } }
            StoreSection.OPEN_SOURCE -> catalog.filter { it.isOpenSource }
            else -> catalog
        }

        val filtered = if (query.isEmpty()) sectionApps else sectionApps.filter {
            it.name.lowercase().contains(query) || it.packageName.lowercase().contains(query) || it.summary.lowercase().contains(query)
        }

        if (filtered.isEmpty()) {
            addEmptyRow(
                if (catalog.isEmpty()) "Catalog not synced yet. Press \"Sync F-Droid\" to fetch real HTTPS repository metadata."
                else "No verified apps matched \"${activeSection.label}\"."
            )
            return
        }

        for (app in filtered) {
            val btn = Button(this).apply {
                text = "${app.name} — v${app.versionName} (${formatBytes(app.downloadSizeBytes)})"
                isAllCaps = false
                setOnClickListener { showStoreDetail(app) }
            }
            listContainer.addView(btn)
        }
    }

    private fun showStoreDetail(app: StoreApp) {
        selectedApp = app
        selectedInstalled = installed.firstOrNull { it.packageName == app.packageName }
        val compat = CompatibilityChecker.check(app)

        detailTitle.text = app.name
        detailMeta.text = "Developer: ${app.developer}\nPackage: ${app.packageName}\nVersion: ${app.versionName} (code ${app.versionCode})\nSize: ${formatBytes(app.downloadSizeBytes)} | License: ${app.license}\nSource: F-Droid Official (HTTPS) | SHA-256: ${app.sha256.take(16)}..."
        detailDesc.text = app.description.ifBlank { app.summary }
        detailCompat.text = "${compat.summary}\n${compat.testingNote}"
        detailPerms.text = if (app.permissions.isEmpty()) "Permissions: None declared" else "Permissions:\n- " + app.permissions.joinToString("\n- ")

        val existing = selectedInstalled
        btnPrimaryAction.visibility = View.VISIBLE
        btnPrimaryAction.isEnabled = compat.compatible && !busyDownloading
        btnPrimaryAction.text = when {
            existing == null -> "Download & Install"
            app.versionCode > existing.versionCode -> "Update to ${app.versionName}"
            else -> "Open App"
        }
        btnPrimaryAction.setOnClickListener {
            if (existing != null && app.versionCode <= existing.versionCode) {
                launchPackage(app.packageName)
            } else {
                confirmAndInstall(app)
            }
        }

        btnOpenSettings.visibility = if (existing != null) View.VISIBLE else View.GONE
        btnUninstall.visibility = if (existing != null) View.VISIBLE else View.GONE
        btnOpenSettings.setOnClickListener { InstalledAppsManager.openAppSettings(this, app.packageName) }
        btnUninstall.setOnClickListener { InstalledAppsManager.requestUninstall(this, app.packageName) }
    }

    private fun showInstalledDetail(info: InstalledAppInfo) {
        val upd = info.availableUpdate
        if (upd != null) {
            showStoreDetail(upd)
            return
        }
        selectedApp = null
        selectedInstalled = info
        detailTitle.text = info.name
        detailMeta.text = "Package: ${info.packageName}\nVersion: ${info.versionName} (code ${info.versionCode})\nAPK Size: ${formatBytes(info.apkSizeBytes)}\nSystem App: ${info.isSystemApp}"
        detailDesc.text = "Installed on this device. No newer matching build found in the synced F-Droid catalog."
        detailCompat.text = "Update status: Up to date (or not managed by F-Droid)."
        detailPerms.text = "View full permissions inside Android App Settings."

        btnPrimaryAction.visibility = View.VISIBLE
        btnPrimaryAction.isEnabled = true
        btnPrimaryAction.text = "Open App"
        btnPrimaryAction.setOnClickListener { launchPackage(info.packageName) }
        btnOpenSettings.visibility = View.VISIBLE
        btnUninstall.visibility = if (!info.isSystemApp) View.VISIBLE else View.GONE
        btnOpenSettings.setOnClickListener { InstalledAppsManager.openAppSettings(this, info.packageName) }
        btnUninstall.setOnClickListener { InstalledAppsManager.requestUninstall(this, info.packageName) }
    }

    private fun confirmAndInstall(app: StoreApp) {
        val permsText = if (app.permissions.isEmpty()) "None declared" else app.permissions.joinToString("\n• ")
        AlertDialog.Builder(this)
            .setTitle("Confirm Download & Install")
            .setMessage(
                "App: ${app.name} (${app.versionName})\n" +
                    "Package: ${app.packageName}\n" +
                    "Source: F-Droid Official (HTTPS)\n" +
                    "Size: ${formatBytes(app.downloadSizeBytes)}\n\n" +
                    "Permissions:\n• $permsText\n\n" +
                    "SHA-256 and signing certificate will be verified before Android's install prompt appears."
            )
            .setPositiveButton("Download & Verify") { _, _ -> startDownloadAndInstall(app) }
            .setNegativeButton("Cancel", null)
            .show()
    }

    private fun startDownloadAndInstall(app: StoreApp) {
        if (busyDownloading) return
        busyDownloading = true
        progressDownload.visibility = View.VISIBLE
        progressDownload.progress = 0
        btnPrimaryAction.isEnabled = false
        tvHeaderStatus.text = "Downloading ${app.name} over HTTPS..."

        worker.execute {
            val dl = ApkInstaller.downloadApk(this, app) { pct ->
                runOnUiThread { progressDownload.progress = pct }
            }
            dl.onFailure { err ->
                runOnUiThread {
                    busyDownloading = false
                    progressDownload.visibility = View.GONE
                    btnPrimaryAction.isEnabled = true
                    tvHeaderStatus.text = "Download failed: ${err.message ?: "error"}"
                }
                return@execute
            }

            val apkFile = dl.getOrThrow()
            runOnUiThread { tvHeaderStatus.text = "Verifying SHA-256 & signing certificate..." }

            val check = ApkSecurityVerifier.verifyApkForInstall(this, apkFile, app)
            if (!check.ok) {
                apkFile.delete()
                runOnUiThread {
                    busyDownloading = false
                    progressDownload.visibility = View.GONE
                    btnPrimaryAction.isEnabled = true
                    tvHeaderStatus.text = "Security check failed: ${check.message}"
                    Toast.makeText(this, check.message, Toast.LENGTH_LONG).show()
                }
                return@execute
            }

            val commit = ApkInstaller.commitSession(this, apkFile, app.packageName)
            runOnUiThread {
                busyDownloading = false
                progressDownload.visibility = View.GONE
                btnPrimaryAction.isEnabled = true
                commit.onSuccess {
                    tvHeaderStatus.text = "Verified. Awaiting your confirmation in Android's installer dialog."
                }.onFailure { err ->
                    tvHeaderStatus.text = "Installer error: ${err.message ?: "unknown"}"
                }
            }
        }
    }

    private fun addEmptyRow(message: String) {
        listContainer.addView(TextView(this).apply {
            text = message
            setTextColor(getColor(R.color.kedar_silver))
            textSize = 13f
            setPadding(8, 12, 8, 12)
        })
    }

    private fun launchGamingCenter() {
        launchPackage("com.kedar.gamingcenter")
    }

    private fun launchPackage(pkg: String) {
        val intent = packageManager.getLaunchIntentForPackage(pkg)
        if (intent == null) {
            Toast.makeText(this, "$pkg is not installed.", Toast.LENGTH_SHORT).show()
            return
        }
        try {
            startActivity(intent)
        } catch (e: Exception) {
            Toast.makeText(this, "Cannot open: ${e.message}", Toast.LENGTH_SHORT).show()
        }
    }

    private fun formatBytes(bytes: Long): String {
        if (bytes <= 0L) return "Unknown size"
        val mb = bytes / (1024.0 * 1024.0)
        return if (mb >= 1.0) String.format("%.1f MB", mb) else String.format("%d KB", bytes / 1024L)
    }
}
