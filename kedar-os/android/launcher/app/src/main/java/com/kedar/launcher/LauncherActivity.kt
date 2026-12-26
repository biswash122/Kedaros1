package com.kedar.launcher

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.provider.Settings
import android.text.Editable
import android.text.TextWatcher
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast

data class AppEntry(val label: String, val packageName: String)

class LauncherActivity : Activity() {

    private lateinit var etSearch: EditText
    private lateinit var dockRow: LinearLayout
    private lateinit var appListContainer: LinearLayout
    private var allApps: List<AppEntry> = emptyList()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_launcher)

        etSearch = findViewById(R.id.et_search)
        dockRow = findViewById(R.id.dock_row)
        appListContainer = findViewById(R.id.app_list_container)

        findViewById<Button>(R.id.btn_wallpaper).setOnClickListener {
            WallpaperManagerHelper.openSystemWallpaperPicker(this)
        }
        findViewById<Button>(R.id.btn_display_settings).setOnClickListener {
            openSafe(Intent(Settings.ACTION_DISPLAY_SETTINGS))
        }
        findViewById<Button>(R.id.btn_wifi_settings).setOnClickListener {
            openSafe(Intent(Settings.ACTION_WIFI_SETTINGS))
        }
        findViewById<Button>(R.id.btn_gaming_center).setOnClickListener {
            launchPackage("com.kedar.gamingcenter")
        }
        findViewById<Button>(R.id.btn_store).setOnClickListener {
            launchPackage("com.kedar.store")
        }

        etSearch.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                renderAppList(s?.toString().orEmpty())
            }
            override fun afterTextChanged(s: Editable?) = Unit
        })

        reloadApps()
    }

    override fun onResume() {
        super.onResume()
        reloadApps()
    }

    private fun reloadApps() {
        val intent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
        val resolved = try {
            packageManager.queryIntentActivities(intent, 0)
        } catch (_: Exception) {
            emptyList()
        }

        val seen = mutableSetOf<String>()
        allApps = resolved.mapNotNull { ri ->
            val pkg = ri.activityInfo?.packageName ?: return@mapNotNull null
            if (!seen.add(pkg) || pkg == packageName) return@mapNotNull null
            val label = try { ri.loadLabel(packageManager).toString() } catch (_: Exception) { pkg }
            AppEntry(label = label, packageName = pkg)
        }.sortedBy { it.label.lowercase() }

        renderDock()
        renderAppList(etSearch.text?.toString().orEmpty())
    }

    private fun renderDock() {
        dockRow.removeAllViews()
        val pinned = DockStore.getPinned(this)
        for (pkg in pinned) {
            val match = allApps.firstOrNull { it.packageName == pkg }
            val title = match?.label ?: pkg.substringAfterLast('.')
            val btn = Button(this).apply {
                text = title
                setOnClickListener { launchPackage(pkg) }
                setOnLongClickListener {
                    DockStore.togglePin(this@LauncherActivity, pkg)
                    renderDock()
                    Toast.makeText(this@LauncherActivity, "Unpinned $title", Toast.LENGTH_SHORT).show()
                    true
                }
            }
            dockRow.addView(btn)
        }
    }

    private fun renderAppList(query: String) {
        appListContainer.removeAllViews()
        val q = query.trim().lowercase()
        val filtered = if (q.isEmpty()) allApps else allApps.filter {
            it.label.lowercase().contains(q) || it.packageName.lowercase().contains(q)
        }

        if (filtered.isEmpty()) {
            appListContainer.addView(TextView(this).apply {
                text = "No installed apps match \"$query\"."
                setTextColor(getColor(R.color.kedar_silver))
                textSize = 13f
            })
            return
        }

        for (app in filtered) {
            val row = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
            }
            val launchBtn = Button(this).apply {
                text = app.label
                layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
                setOnClickListener { launchPackage(app.packageName) }
            }
            val pinBtn = Button(this).apply {
                val pinned = DockStore.getPinned(this@LauncherActivity).contains(app.packageName)
                text = if (pinned) "Unpin" else "Pin"
                setOnClickListener {
                    DockStore.togglePin(this@LauncherActivity, app.packageName)
                    renderDock()
                    renderAppList(etSearch.text?.toString().orEmpty())
                }
            }
            row.addView(launchBtn)
            row.addView(pinBtn)
            appListContainer.addView(row)
        }
    }

    private fun launchPackage(pkg: String) {
        val intent = packageManager.getLaunchIntentForPackage(pkg)
        if (intent == null) {
            Toast.makeText(this, "$pkg is not installed.", Toast.LENGTH_SHORT).show()
            return
        }
        openSafe(intent)
    }

    private fun openSafe(intent: Intent) {
        try {
            startActivity(intent)
        } catch (e: Exception) {
            Toast.makeText(this, "Cannot launch: ${e.message ?: "unknown"}", Toast.LENGTH_SHORT).show()
        }
    }
}
