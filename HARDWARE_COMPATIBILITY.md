# HARDWARE COMPATIBILITY — Acer Aspire R3-131T

## Exact Target Specification

| Subsystem | Hardware | Status | Engineering Considerations |
|---|---|---|---|
| Platform | Acer Aspire R3-131T | TARGET | Convertible 11.6" laptop; native display commonly `1366×768` |
| CPU | Intel Celeron N3050 (2 cores, `x86_64`) | NOT TESTED | 1.60 GHz base / 2.16 GHz burst; low TDP — preserve thermal governors |
| RAM | 2 GB DDR3L-1600 | CRITICAL LIMIT | Idle OS + GMS can easily exceed 1.1 GB; disable animations & heavy blurs; evaluate `lz4` ZRAM safely |
| GPU | Intel HD Graphics 400 (Braswell, PCI `8086:22b1`) | NOT TESTED | Requires Linux `i915` kernel driver + Mesa DRI/OpenGL ES (`crocus`/`i965` depending on Mesa version) |
| Storage | 32 GB eMMC | LIMITED | Never keep full Android build trees on internal storage; test Live USB first |
| Firmware | Insyde UEFI BIOS (`x86_64`) | NOT TESTED | Preserve existing EFI boot entries; Secure Boot may need manual disabling in BIOS for unsigned Android-x86 USB boot |
| USB | 8 GB USB Flash Drive | MEDIA TARGET | Sufficient for hybrid x86_64 Live USB ISO |
| Wi-Fi / BT | Laptop wireless module (model unverified) | NOT TESTED | Confirm exact PCI/USB chipset via `lspci` / `lsusb` before modifying firmware blobs |
| Audio / Mic | Braswell Intel SST / HDA (unverified) | NOT TESTED | Confirm ALSA card and Android Audio HAL routing on real hardware |
| Input | Keyboard, mouse, touchpad, touchscreen (if fitted) | NOT TESTED | Test right-click, scroll, keyboard shortcuts, and touchpad gestures in Live USB |

## Known Hardware Risks

1. **2 GB RAM pressure:** Opening a heavy browser + Roblox simultaneously may trigger Android's Low Memory Killer (LMK).
2. **Intel Braswell graphics (`0x22b1`):** Older kernels/Mesa builds can exhibit EGL glitches or software-rendering fallback (`llvmpipe`). Always check real OpenGL ES renderer string via `dumpsys SurfaceFlinger` and keep a `nomodeset xforcevesa` GRUB fallback entry.
3. **Thermal throttling:** Never disable `thermald` or CPU governors on the fanless/low-power N3050 design.
4. **Insyde UEFI quirks:** Some Acer R3-131T firmware versions only show USB boot options after setting a Supervisor Password or disabling Secure Boot and enabling `F12 Boot Menu`.
