---
title: Meowrch overview
description: What Meowrch 4.2.0 comes with and how to pick a desktop session
sidebar:
  order: 1
---

**Meowrch** is Arch Linux with a desktop already set up for you. You get a bar, an app menu, a file manager, a terminal and a common set of shortcuts. If you have never used a tiling window manager, start with the [first-login tour](/en/meowrch-base/tour/).

## Pick a session

| Session | What is different |
| :--- | :--- |
| [Hyprland](/en/meowrch-base/sessions/hyprland/) | Tiling on Wayland. If you prefer title bars and a dock, try [Desktop Mode](/en/meowrch-base/ecosystem/mewline/desktop-mode/). |
| [BSPWM](/en/meowrch-base/sessions/bspwm/) | Tiling on X11. Pick it if an app or a piece of hardware needs X11. |
| [Niri](/en/meowrch-base/sessions/niri/) | Wayland with scrolling columns: windows do not all have to fit on one screen. New in 4.2.0. |

Choose one or more in Builder. You can switch between installed sessions when you log in. To install the packages for another session, use [`meowrch wm add`](/en/usage/cli/#window-managers). Builder handles the Meowrch configs.

## What is ready when you log in

- [**Mewline**](/en/meowrch-base/ecosystem/mewline/mewline/) is the bar with the app menu, calendar, sound and network controls. In 4.2.0 it runs on Quickshell in all three sessions.
- [**Wallpapers**](/en/meowrch-base/customization/wallpapers/) — `Super + W` opens photos, videos, Wallpaper Engine and shaders. Live wallpapers may need extra packages.
- [**Themes**](/en/meowrch-base/customization/themes/) — `Super + T` changes the palette. It can follow your wallpaper or stay fixed.
- [**Optimisations**](/en/optimization/performance-advantages/) — `meowrch-settings` takes care of ZRAM, app priorities and other system settings. You do not have to set them up again by hand.

:::tip[Start here]
New to Meowrch? Follow the [installation guide](/en/installation/complete-guide/). Already on 4.1? See [how to update to 4.2.0](/en/installation/updating/).
:::
