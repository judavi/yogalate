#!/usr/bin/env python3
"""Pick an App Store provisioning profile name from apple-actions JSON output."""
from __future__ import annotations

import json
import os
import sys


def main() -> int:
    raw = os.environ.get("PROFILES_JSON") or (sys.argv[1] if len(sys.argv) > 1 else "")
    if not raw:
        print("PROFILES_JSON is empty", file=sys.stderr)
        return 1

    profiles = json.loads(raw)
    if not isinstance(profiles, list) or not profiles:
        print(f"No provisioning profiles found: {raw}", file=sys.stderr)
        return 1

    preferred = [
        profile
        for profile in profiles
        if str(profile.get("type", "")).upper() in {"IOS_APP_STORE", "APP_STORE", ""}
        or "store" in str(profile.get("name", "")).lower()
    ]
    chosen = preferred[0] if preferred else profiles[0]
    name = chosen.get("name")
    if not name:
        print(f"Profile is missing a name: {chosen}", file=sys.stderr)
        return 1

    print(name)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
