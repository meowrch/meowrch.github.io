---
title: Синтаксис
description: "Как писать горячие клавиши в Hyprland, BSPWM и Niri"
sidebar:
  order: 1
---

Выберите раздел для своей сессии. Сочетания часто одинаковые, но в каждой сессии свой формат конфига.

## Hyprland (Lua)

Hyprland в Meowrch настраивается через **Lua**: `~/.config/hypr/hyprland.lua` вызывает `require("default/keybindings")`, а затем `require("userprefs")`. Привязки по умолчанию лежат в `~/.config/hypr/default/keybindings.lua`, личные правки — в `~/.config/hypr/userprefs.lua`.

### Синтаксис

```lua
hl.bind(keys, dispatcher, options)
```

| Аргумент | Значение |
| :--- | :--- |
| `keys` | Модификаторы и одна клавиша, соединённые через `" + "`: `"SUPER + SHIFT + Q"` |
| `dispatcher` | Что выполнить: `hl.dsp.exec_cmd("kitty")`, `hl.dsp.window.close()` и т.д. |
| `options` | Таблица с `description`, `repeating`, `locked`, `release`, `mouse`, … |

В файле по умолчанию строка `keys` собирается из переменных, поэтому там стоит `mainMod .. " + Return"`, а не готовая строка:

```lua
local mainMod = "SUPER"
local subMod = mainMod .. " + SHIFT"
local bin = os.getenv("XDG_BIN_HOME") or (os.getenv("HOME") .. "/bin")
```

| Часть | Примеры значений |
| :--- | :--- |
| Модификаторы | `SUPER`, `SHIFT`, `CTRL`, `ALT` — регистр не важен |
| Именованные клавиши | `Return`, `Escape`, `Space`, `Delete`, `Print`, `Tab`, `left`/`right`/`up`/`down`, `mouse_down`/`mouse_up` |
| Сырой код клавиши | `code:60` — физическая клавиша, обычно точка; открывает выбор эмодзи |
| Кнопки мыши | `mouse:272` (левая), `mouse:273` (правая) |

Имена клавиш, кроме `code:` и `mouse:`, — это keysym из XKB, и сравниваются они без учёта регистра, так что `"SUPER + k"` и `"SUPER + K"` — одна и та же привязка.

### Что можно указать в таблице опций

```lua
hl.bind(subMod .. " + right", hl.dsp.window.resize({ x = 30, y = 0, relative = true }), {
	description = "Resize window right",
	repeating = true,
})
```

`description` — текст, который показывает HotKeyHub. `repeating = true` заставляет действие срабатывать, пока клавиша удерживается: Meowrch использует это для громкости, яркости и изменения размера окна. `locked = true` (мультимедийные клавиши) оставляет привязку рабочей при заблокированном экране. `release = true` выполняет команду при отпускании клавиши — так обновляется индикатор Caps Lock. `mouse = true` помечает привязку на кнопку мыши.

:::note[Субмапы]
`Super + Escape` вызывает `hl.dsp.submap("passthru")` и переходит в субмап, объявленный через `hl.define_submap`. Внутри него ровно одна привязка — `Super + Escape`, вызывающая `hl.dsp.submap("reset")` и возвращающая обычную карту. Всё остальное в это время не отвечает.
:::

### Как убрать или заменить привязку

`hl.unbind("SUPER + B")` удаляет все привязки на этом сочетании — пробелы и регистр при сравнении не важны, — а `hl.unbind("all")` очищает весь реестр. Файл `userprefs.lua` загружается после `keybindings.lua`, но `hl.bind` не заменяет существующее сочетание: остаются обе привязки, и выполняются обе команды. Сначала снимите стандартную, потом вешайте свою:

```lua
hl.unbind("SUPER + B")
hl.bind("SUPER + B", hl.dsp.exec_cmd("sh " .. bin .. "/toggle-bar.sh --toggle --wm hyprland"))
```

Перезагрузка — `Ctrl + Shift + R` или `hyprctl reload`. Синтаксическая ошибка в Lua-модуле останавливает загрузку остатка файла, поэтому после правки смотрите лог, а не исходите из того, что перезагрузка прошла успешно.

Официальный справочник: [Hyprland wiki — binds](https://wiki.hypr.land/Configuring/Binds/).

## BSPWM (sxhkd)

Файл привязок — `~/.config/bspwm/sxhkdrc`. Скрипт `bspwmrc` подключает `default/initial.sh`, который запускает `sxhkd -c ~/.config/bspwm/sxhkdrc`.

Каждая строка читается так:

- строка, начинающаяся с `#`, игнорируется;
- строка, начинающаяся с пробела, считается командой;
- иначе строка — это комбинация клавиш: имена клавиш через пробел или `+`.

### Синтаксис

```text
[MODIFIER + ]*[~][@]SYMBOL
    COMMAND
```

| Элемент | Значение |
| :--- | :--- |
| `MODIFIER` | `super`, `hyper`, `meta`, `alt`, `control`, `ctrl`, `shift`, `mode_switch`, `lock`, `mod1`…`mod5`, `any` |
| `@` | Выполнить команду при отпускании, а не при нажатии |
| `~` | Заодно передать событие в приложение с фокусом |
| `SYMBOL` | Символ клавиши; узнать можно через `xev` |

Команда выполняется через `$SHELL -c`, поэтому переменные оболочки раскрываются — файл Meowrch на это и опирается, когда пишет `bash "$XDG_BIN_HOME/menu-dispatch.sh" power`.

Для кнопок мыши используются `button1`, `button2`, … `button24`. Можно задать последовательность `{SYMBOL_1,...,SYMBOL_N}` и передать такой же список в команде — sxhkd подставит элемент, соответствующий нажатой клавише:

```text
super + {q,k}
    echo {quit,kill}
```

Диапазоны вида `{a-z}` тоже поддерживаются, а `_` означает пустой элемент. Литеральные фигурные скобки экранируются обратным слешем. Несколько аккордов через `;` образуют цепочку, которую нужно нажать по порядку; `:` вместо `;` не обрывает цепочку на последнем аккорде.

### Примеры

```text
# При нажатии левой кнопки мыши эмулировать Alt_R+F1
button1
    xte "keydown Alt_R" "keydown F1" "keyup Alt_R" "keyup F1"

# Открыть терминал по Super + Return
super + Return
    kitty
```

### Если сочетание объявлено дважды

sxhkd захватывает **первое** подходящее сочетание в файле, а для второго печатает `Hotkey interference found and may not be matched`. Вторая команда не выполняется никогда.

В стандартном конфиге BSPWM так и есть: `super + shift + Right` объявлен сначала как обмен окнами, а ниже — как изменение размера. Побеждает обмен, поэтому `Super + Shift + ←/↑/→/↓` меняет окна местами, а блок с ресайзом — мёртвый код. Добавляя привязку, сначала поищите такое же сочетание в `sxhkdrc`: `grep -n "super + shift" ~/.config/bspwm/sxhkdrc`.

Перезагрузка — `Ctrl + Shift + R`: выполняется `bspc wm -r`, и `sxhkd` перезапускается через `initial.sh`. Чтобы проверить файл, не трогая сессию, запустите `sxhkd -c ~/.config/bspwm/sxhkdrc` в терминале — он напечатает синтаксические ошибки и предупреждения о конфликтах, а `Ctrl + C` вернёт вас к работающему экземпляру.

Подробнее — в [репозитории sxhkd](https://github.com/baskerville/sxhkd) и на [Arch Wiki](https://wiki.archlinux.org/title/Sxhkd).

## Niri (KDL)

Стандартные сочетания лежат в `~/.config/niri/default/binds.kdl`, ваши — в `~/.config/niri/userprefs.kdl`. `Mod` в обычной сессии Niri означает `Super`.

```kdl
// ~/.config/niri/userprefs.kdl
binds {
    Mod+Shift+G { spawn "gimp"; }
}
```

Сохраните файл: Niri перечитает его сам. Если новая привязка не сработала, выполните `niri validate` — он сообщит об ошибках в конфиге.
