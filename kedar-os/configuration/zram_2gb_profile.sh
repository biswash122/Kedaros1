#!/usr/bin/env bash
set -euo pipefail

# KEDAR OS — Reversible ZRAM Inspection & Proposal (2 GB DDR3L-1600)
# Safe read-only inspection by default. Never disables thermal protection.

echo "=== KEDAR OS 2 GB RAM / ZRAM Inspection ==="
echo "Memory summary:"
free -m 2>/dev/null || head -n 5 /proc/meminfo
echo ""
echo "Active swap / ZRAM devices:"
cat /proc/swaps 2>/dev/null || echo "No swap readable"
echo ""
echo "ZRAM compression algorithms:"
cat /sys/block/zram0/comp_algorithm 2>/dev/null || echo "zram0 not initialized"
echo ""
echo "Recommended test target (do not force without kernel check):"
echo "  Algorithm: lz4 | Size: 1024M (50% of 2 GB RAM)"
