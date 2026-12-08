---
title: Syntax
description: "How to write hotkeys in Hyprland, BSPWM and Niri"
sidebar:
  order: 1
---

Pick your session below. The shortcuts are often the same, but each session has its own config format.

## Hyprland (Lua)

Hyprland in Meowrch is configured through **Lua**: `~/.config/hypr/hyprland.lua` calls `require("default/keybindings")` and then `require("userprefs")`. Defaults live in `~/.config/hypr/default/keybindings.lua`, personal overrides go to `~/.config/hypr/userprefs.lua`.

### Syntax

```lua
hl.bind(keys, dispatcher, options)
```

| Argument | Meaning |
| :--- | :--- |
| `keys` | Modifiers and one key joined with `" + "`: `"SUPER + SHIFT + Q"` |
| `dispatcher` | What to run: `hl.dsp.exec_cmd("kitty")`, `hl.dsp.window.close()`, … |
| `options` | Table with `description`, `repeating`, `locked`, `release`, `mouse`, … |

The default file builds the `keys` string from variables, which is why you see `mainMod .. " + Return"` instead of a literal:

```lua
local mainMod = "SUPER"
local subMod = mainMod .. " + SHIFT"
local bin = os.getenv("XDG_BIN_HOME") or (os.getenv("HOME") .. "/bin")
```

| Part | Example values |
| :--- | :--- |
| Modifiers | `SUPER`, `SHIFT`, `CTRL`, `ALT` — upper or lower case both work |
| Named keys | `Return`, `Escape`, `Space`, `Delete`, `Print`, `Tab`, `left`/`right`/`up`/`down`, `mouse_down`/`mouse_up` |
| Raw keycode | `code:60` — the physical key usually labelled period, used for the emoji picker |
| Mouse buttons | `mouse:272` (left), `mouse:273` (right) |

Key names other than `code:` and `mouse:` are XKB keysyms and are matched case-insensitively, so `"SUPER + k"` and `"SUPER + K"` are the same bind.

### What the option table can say

```lua
hl.bind(subMod .. " + right", hl.dsp.window.resize({ x = 30, y = 0, relative = true }), {
	description = "Resize window right",
	repeating = true,
})
```

`description` is the text HotKeyHub shows. `repeating = true` makes the action fire while the key is held — Meowrch uses it for volume, brightness and window resizing. `locked = true` (media keys) keeps the bind active while the session is locked. `release = true` runs the command on key release, which is how the Caps Lock indicator is refreshed. `mouse = true` marks a mouse-button bind.

:::note[Submaps]
`Super + Escape` calls `hl.dsp.submap("passthru")` and enters a submap defined with `hl.define_submap`. Inside it there is exactly one bind — `Super + Escape`, which calls `hl.dsp.submap("reset")` and returns to the normal map. Everything else stops responding in between.
:::

### Removing and replacing binds

`hl.unbind("SUPER + B")` removes every bind on that chord — the comparison ignores spaces and case — and `hl.unbind("all")` clears the whole registry. `userprefs.lua` is loaded after `keybindings.lua`, but `hl.bind` does not replace an existing chord: both binds stay registered and both commands run. Remove the default first, then bind your own:

```lua
hl.unbind("SUPER + B")
hl.bind("SUPER + B", hl.dsp.exec_cmd("sh " .. bin .. "/toggle-bar.sh --toggle --wm hyprland"))
```

Reload with `Ctrl + Shift + R` or `hyprctl reload`. A syntax error in a Lua module stops the rest of the file from loading, so after editing check the log rather than assuming the reload worked.

Official reference: [Hyprland wiki — binds](https://wiki.hypr.land/Configuring/Binds/).

## BSPWM (sxhkd)

Hotkey configuration is located at `~/.config/bspwm/sxhkdrc`. `bspwmrc` sources `default/initial.sh`, which starts `sxhkd -c ~/.config/bspwm/sxhkdrc`.

Each line in the file is interpreted as follows:

- a line starting with `#` is ignored;
- a line starting with whitespace is read as the command to run;
- otherwise the line is a key combination: key names separated by space or `+`.

### Syntax

```text
[MODIFIER + ]*[~][@]SYMBOL
    COMMAND
```

| Element | Meaning |
| :--- | :--- |
| `MODIFIER` | `super`, `hyper`, `meta`, `alt`, `control`, `ctrl`, `shift`, `mode_switch`, `lock`, `mod1`…`mod5`, `any` |
| `@` | Run the command on key release instead of key press |
| `~` | Replay the event to the focused client as well |
| `SYMBOL` | Key symbol; find it with `xev` |

The command is executed as `$SHELL -c COMMAND`, so shell variables work — the Meowrch file relies on that and writes `bash "$XDG_BIN_HOME/menu-dispatch.sh" power`.

For mouse buttons use `button1`, `button2`, … `button24`. You can write a sequence `{SYMBOL_1,...,SYMBOL_N}` and pass a matching list in the command — sxhkd substitutes the element matching the pressed key:

```text
super + {q,k}
    echo {quit,kill}
```

Ranges like `{a-z}` are supported too, and `_` stands for an empty element. Escape literal curly braces with a backslash. Several chords separated by `;` form a chain that must be pressed in order; `:` instead of `;` keeps the chain from aborting at its tail.

### Examples

```text
# On left mouse button press, emulate Alt_R+F1 press
button1
    xte "keydown Alt_R" "keydown F1" "keyup Alt_R" "keyup F1"

# Open a terminal on Super + Return
super + Return
    kitty
```

### When one chord is declared twice

sxhkd grabs the **first** matching chord in the file and prints `Hotkey interference found and may not be matched` for the second one. The second command is never executed.

This happens in the default BSPWM config: `super + shift + Right` is declared once as a window swap and again, further down, as a resize. The swap wins, so `Super + Shift + ←/↑/→/↓` swaps windows and the resize block is dead code. If you add a bind, search `sxhkdrc` for the same chord first — `grep -n "super + shift" ~/.config/bspwm/sxhkdrc`.

Reload with `Ctrl + Shift + R`, which runs `bspc wm -r` and restarts `sxhkd` through `initial.sh`. To test a file without touching the session, run `sxhkd -c ~/.config/bspwm/sxhkdrc` in a terminal: it prints syntax errors and interference warnings, and `Ctrl + C` returns you to the running instance.

For more details see the [sxhkd repository](https://github.com/baskerville/sxhkd) or the [Arch Wiki](https://wiki.archlinux.org/title/Sxhkd).

## Niri (KDL)

Default bindings are in `~/.config/niri/default/binds.kdl`. Put your own in `~/.config/niri/userprefs.kdl`. In a normal Niri session, `Mod` means `Super`.

```kdl
// ~/.config/niri/userprefs.kdl
binds {
    Mod+Shift+G { spawn "gimp"; }
}
```

Save the file and Niri reloads it. If the bind does not work, run `niri validate` to check for configuration errors.
