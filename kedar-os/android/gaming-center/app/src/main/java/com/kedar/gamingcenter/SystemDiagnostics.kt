package com.kedar.gamingcenter

import android.app.ActivityManager
import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.os.Build
import android.os.Environment
import android.os.StatFs
import java.io.File

data class InstalledGame(
    val label: String,
    val packageName: String,
    val isRoblox: Boolean
)

data class SystemSnapshot(
    val androidVersion: String,
    val sdkInt: Int,
    val kernelVersion: String,
    val abiList: String,
    val cpuCores: Int,
    val cpuModel: String,
    val totalRamMb: Long,
    val availableRamMb: Long,
    val lowMemoryState: Boolean,
    val totalStorageGb: Double,
    val freeStorageGb: Double,
    val gpuSummary: String,
    val thermalCelsius: String,
    val networkConnected: Boolean,
    val robloxInstalled: Boolean,
    val detectedGames: List<InstalledGame>
)

object SystemDiagnostics {

    const val ROBLOX_PACKAGE = "com.roblox.client"

    fun collect(context: Context): SystemSnapshot {
        val am = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
        val memInfo = ActivityManager.MemoryInfo()
        am.getMemoryInfo(memInfo)

        val stat = StatFs(Environment.getDataDirectory().path)
        val totalBytes = stat.blockCountLong * stat.blockSizeLong
        val freeBytes = stat.availableBlocksLong * stat.blockSizeLong

        val pm = context.packageManager
        val robloxInstalled = try {
            pm.getPackageInfo(ROBLOX_PACKAGE, 0)
            true
        } catch (_: Exception) {
            false
        }

        val games = discoverGames(pm)

        return SystemSnapshot(
            androidVersion = Build.VERSION.RELEASE ?: "Unknown",
            sdkInt = Build.VERSION.SDK_INT,
            kernelVersion = System.getProperty("os.version") ?: readFirstLine("/proc/version") ?: "Unknown",
            abiList = Build.SUPPORTED_ABIS.joinToString(", "),
            cpuCores = Runtime.getRuntime().availableProcessors(),
            cpuModel = readCpuModel(),
            totalRamMb = memInfo.totalMem / (1024L * 1024L),
            availableRamMb = memInfo.availMem / (1024L * 1024L),
            lowMemoryState = memInfo.lowMemory,
            totalStorageGb = totalBytes / (1024.0 * 1024.0 * 1024.0),
            freeStorageGb = freeBytes / (1024.0 * 1024.0 * 1024.0),
            gpuSummary = readGpuSummary(),
            thermalCelsius = readThermalCelsius(),
            networkConnected = isNetworkOnline(context),
            robloxInstalled = robloxInstalled,
            detectedGames = games
        )
    }

    fun formatReport(snap: SystemSnapshot, profileTitle: String): String {
        val sb = StringBuilder()
        sb.appendLine("=== KEDAR Gaming Center Diagnostic Snapshot ===")
        sb.appendLine("Active Profile: $profileTitle")
        sb.appendLine("Android: ${snap.androidVersion} (API ${snap.sdkInt})")
        sb.appendLine("Kernel: ${snap.kernelVersion}")
        sb.appendLine("ABIs: ${snap.abiList}")
        sb.appendLine("CPU: ${snap.cpuModel} (${snap.cpuCores} cores)")
        sb.appendLine("RAM: ${snap.availableRamMb} MB free / ${snap.totalRamMb} MB total (lowMemory=${snap.lowMemoryState})")
        sb.appendLine(String.format("Storage: %.2f GB free / %.2f GB total", snap.freeStorageGb, snap.totalStorageGb))
        sb.appendLine("GPU: ${snap.gpuSummary}")
        sb.appendLine("Thermal Zone 0: ${snap.thermalCelsius}")
        sb.appendLine("FPS Counter: Not measured (requires live frame timing / dumpsys gfxinfo on target device)")
        sb.appendLine("Network Online: ${snap.networkConnected}")
        sb.appendLine("Roblox API Check (>=26): ${if (snap.sdkInt >= 26) "PASS (API ${snap.sdkInt})" else "FAIL (API ${snap.sdkInt})"}")
        sb.appendLine("Roblox Installed ($ROBLOX_PACKAGE): ${snap.robloxInstalled}")
        sb.appendLine("Detected Games: ${snap.detectedGames.joinToString { "${it.label} (${it.packageName})" }}")
        return sb.toString()
    }

    private fun discoverGames(pm: PackageManager): List<InstalledGame> {
        val intent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
        val resolved = try {
            pm.queryIntentActivities(intent, 0)
        } catch (_: Exception) {
            return emptyList()
        }

        val out = mutableListOf<InstalledGame>()
        val seen = mutableSetOf<String>()

        for (ri in resolved) {
            val pkg = ri.activityInfo?.packageName ?: continue
            if (!seen.add(pkg)) continue
            val appInfo = ri.activityInfo?.applicationInfo ?: continue
            val isGameCategory = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
                appInfo.category == ApplicationInfo.CATEGORY_GAME
            val isRoblox = pkg == ROBLOX_PACKAGE
            if (isGameCategory || isRoblox) {
                val label = try {
                    ri.loadLabel(pm).toString()
                } catch (_: Exception) {
                    pkg
                }
                out.add(InstalledGame(label = label, packageName = pkg, isRoblox = isRoblox))
            }
        }
        return out.sortedWith(compareByDescending<InstalledGame> { it.isRoblox }.thenBy { it.label })
    }

    private fun readCpuModel(): String {
        return try {
            val f = File("/proc/cpuinfo")
            if (!f.canRead()) return "Unavailable"
            val line = f.useLines { seq ->
                seq.firstOrNull { it.startsWith("model name") || it.startsWith("Hardware") }
            }
            line?.substringAfter(':')?.trim() ?: "Unknown x86_64 CPU"
        } catch (_: Exception) {
            "Unavailable"
        }
    }

    private fun readGpuSummary(): String {
        return try {
            val pciDir = File("/sys/bus/pci/devices")
            if (!pciDir.exists() || !pciDir.canRead()) return "PCI info unavailable (verify via dumpsys SurfaceFlinger)"
            val devices = pciDir.listFiles() ?: return "Unavailable"
            for (d in devices) {
                val cls = readFirstLine(File(d, "class").path) ?: continue
                if (cls.startsWith("0x03")) {
                    val vendor = readFirstLine(File(d, "vendor").path) ?: "unknown"
                    val device = readFirstLine(File(d, "device").path) ?: "unknown"
                    val driverLink = File(d, "driver")
                    val driver = if (driverLink.exists()) {
                        try {
                            driverLink.canonicalFile.name
                        } catch (_: Exception) {
                            "unknown"
                        }
                    } else {
                        "none"
                    }
                    return "PCI $vendor:$device (driver: $driver)"
                }
            }
            "No PCI display controller exposed (check SurfaceFlinger)"
        } catch (_: Exception) {
            "Unavailable"
        }
    }

    private fun readThermalCelsius(): String {
        val zone = File("/sys/class/thermal/thermal_zone0/temp")
        return try {
            if (!zone.canRead()) return "Unavailable"
            val raw = zone.readText().trim().toDoubleOrNull() ?: return "Unavailable"
            val celsius = if (raw > 1000.0) raw / 1000.0 else raw
            String.format("%.1f °C", celsius)
        } catch (_: Exception) {
            "Unavailable"
        }
    }

    private fun isNetworkOnline(context: Context): Boolean {
        return try {
            val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
            val network = cm.activeNetwork ?: return false
            val caps = cm.getNetworkCapabilities(network) ?: return false
            caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
        } catch (_: Exception) {
            false
        }
    }

    private fun readFirstLine(path: String): String? {
        return try {
            val f = File(path)
            if (f.canRead()) f.bufferedReader().use { it.readLine()?.trim() } else null
        } catch (_: Exception) {
            null
        }
    }
}
