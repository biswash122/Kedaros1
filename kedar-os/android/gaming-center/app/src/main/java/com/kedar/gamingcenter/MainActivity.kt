package com.kedar.gamingcenter

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.provider.Settings
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast

class MainActivity : Activity() {

    private lateinit var tvStatusBanner: TextView
    private lateinit var tvDiagnostics: TextView
    private lateinit var tvProfileNote: TextView
    private lateinit var tvErrorLog: TextView
    private lateinit var gameContainer: LinearLayout

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        ErrorReporter.installCrashHandler(this)
        setContentView(R.layout.activity_main)

        tvStatusBanner = findViewById(R.id.tv_status_banner)
        tvDiagnostics = findViewById(R.id.tv_diagnostics)
        tvProfileNote = findViewById(R.id.tv_profile_note)
        tvErrorLog = findViewById(R.id.tv_error_log)
        gameContainer = findViewById(R.id.game_container)

        findViewById<Button>(R.id.btn_profile_balanced).setOnClickListener {
            applyProfile(KedarProfile.BALANCED)
        }
        findViewById<Button>(R.id.btn_profile_gaming).setOnClickListener {
            applyProfile(KedarProfile.GAMING)
        }
        findViewById<Button>(R.id.btn_profile_battery).setOnClickListener {
            applyProfile(KedarProfile.BATTERY_SAVER)
        }
        findViewById<Button>(R.id.btn_profile_low_memory).setOnClickListener {
            applyProfile(KedarProfile.LOW_MEMORY)
        }
        findViewById<Button>(R.id.btn_refresh).setOnClickListener {
            refreshAll()
        }
        findViewById<Button>(R.id.btn_export_diag).setOnClickListener {
            exportDiagnostics()
        }
        findViewById<Button>(R.id.btn_open_settings).setOnClickListener {
            openIntentSafe(Intent(Settings.ACTION_SETTINGS))
        }
        findViewById<Button>(R.id.btn_launch_roblox).setOnClickListener {
            launchPackage(SystemDiagnostics.ROBLOX_PACKAGE, "Official Roblox")
        }
        findViewById<Button>(R.id.btn_open_store).setOnClickListener {
            launchPackage("com.kedar.store", "KEDAR STORE")
        }

        refreshAll()
    }

    override fun onResume() {
        super.onResume()
        refreshAll()
    }

    private fun applyProfile(profile: KedarProfile) {
        val msg = PerformanceProfiles.apply(this, profile)
        tvProfileNote.text = msg
        ErrorReporter.append(this, "Profile action: $msg")
        refreshAll()
    }

    private fun refreshAll() {
        val activeProfile = PerformanceProfiles.getActive(this)
        val snap = SystemDiagnostics.collect(this)

        tvStatusBanner.text =
            "Active Profile: ${activeProfile.title} | RAM Free: ${snap.availableRamMb} MB / ${snap.totalRamMb} MB"
        tvDiagnostics.text = SystemDiagnostics.formatReport(snap, activeProfile.title)
        tvErrorLog.text = ErrorReporter.readLatest(this)

        gameContainer.removeAllViews()
        if (snap.detectedGames.isEmpty()) {
            val empty = TextView(this).apply {
                text = "No installed games detected (including com.roblox.client). Install official games to appear here."
                setTextColor(getColor(R.color.kedar_silver))
                textSize = 13f
                setPadding(0, 8, 0, 8)
            }
            gameContainer.addView(empty)
        } else {
            for (game in snap.detectedGames) {
                val btn = Button(this).apply {
                    text = "Launch ${game.label}"
                    setOnClickListener { launchPackage(game.packageName, game.label) }
                }
                gameContainer.addView(btn)
            }
        }
    }

    private fun launchPackage(pkg: String, label: String) {
        val launch = packageManager.getLaunchIntentForPackage(pkg)
        if (launch == null) {
            val msg = "$label ($pkg) is not installed on this system."
            tvProfileNote.text = msg
            ErrorReporter.append(this, msg)
            Toast.makeText(this, msg, Toast.LENGTH_SHORT).show()
            return
        }
        openIntentSafe(launch)
    }

    private fun exportDiagnostics() {
        val active = PerformanceProfiles.getActive(this)
        val report = SystemDiagnostics.formatReport(SystemDiagnostics.collect(this), active.title)
        val logFile = ErrorReporter.append(this, report)
        tvErrorLog.text = ErrorReporter.readLatest(this)

        val share = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_SUBJECT, "KEDAR OS Diagnostics")
            putExtra(Intent.EXTRA_TEXT, report)
        }
        Toast.makeText(this, "Saved to ${logFile.name}", Toast.LENGTH_SHORT).show()
        openIntentSafe(Intent.createChooser(share, "Share KEDAR Diagnostics"))
    }

    private fun openIntentSafe(intent: Intent) {
        try {
            startActivity(intent)
        } catch (e: Exception) {
            val msg = "Unable to open activity: ${e.message ?: "unknown error"}"
            ErrorReporter.append(this, msg)
            Toast.makeText(this, msg, Toast.LENGTH_SHORT).show()
        }
    }
}
