#!/usr/bin/env python3
# claude-switch top-bar icon (Linux): the active account and its session usage beside the icon, and a menu to switch.
# It speaks StatusNotifierItem over D-Bus itself (what Ubuntu's top bar, KDE, Cinnamon and XFCE show), so it needs
# only Python's GObject bindings, not an app-indicator package. The window server starts it (Top bar switch) and
# holds its stdin open; it exits when stdin closes, i.e. with the server.
#   python3 tray.py [claude-switch command...]     default: node claude-switch.js next to this file
import json, os, subprocess, sys, time
from gi.repository import Gio, GLib

HERE = os.path.dirname(os.path.abspath(__file__))
CMD = sys.argv[1:] or ['node', os.path.join(HERE, 'claude-switch.js')]
ICON = os.path.join(HERE, 'assets', 'icon.svg')
ITEM, MENU, SNI, DBM = '/StatusNotifierItem', '/MenuBar', 'org.kde.StatusNotifierItem', 'com.canonical.dbusmenu'
ACCOUNT = 100  # menu ids from here on are accounts, in list order

XML = f'''<node>
<interface name="{SNI}">
  <property name="Category" type="s" access="read"/><property name="Id" type="s" access="read"/>
  <property name="Title" type="s" access="read"/><property name="Status" type="s" access="read"/>
  <property name="IconName" type="s" access="read"/><property name="IconThemePath" type="s" access="read"/>
  <property name="ToolTip" type="(sa(iiay)ss)" access="read"/><property name="ItemIsMenu" type="b" access="read"/>
  <property name="Menu" type="o" access="read"/>
  <property name="XAyatanaLabel" type="s" access="read"/><property name="XAyatanaLabelGuide" type="s" access="read"/>
  <method name="Activate"><arg type="i" direction="in"/><arg type="i" direction="in"/></method>
  <method name="SecondaryActivate"><arg type="i" direction="in"/><arg type="i" direction="in"/></method>
  <method name="ContextMenu"><arg type="i" direction="in"/><arg type="i" direction="in"/></method>
  <method name="Scroll"><arg type="i" direction="in"/><arg type="s" direction="in"/></method>
  <signal name="NewToolTip"/><signal name="XAyatanaNewLabel"><arg type="s"/><arg type="s"/></signal>
</interface>
<interface name="{DBM}">
  <property name="Version" type="u" access="read"/><property name="TextDirection" type="s" access="read"/>
  <property name="Status" type="s" access="read"/><property name="IconThemePath" type="as" access="read"/>
  <method name="GetLayout"><arg type="i" direction="in"/><arg type="i" direction="in"/><arg type="as" direction="in"/>
    <arg type="u" direction="out"/><arg type="(ia{{sv}}av)" direction="out"/></method>
  <method name="GetGroupProperties"><arg type="ai" direction="in"/><arg type="as" direction="in"/>
    <arg type="a(ia{{sv}})" direction="out"/></method>
  <method name="GetProperty"><arg type="i" direction="in"/><arg type="s" direction="in"/><arg type="v" direction="out"/></method>
  <method name="Event"><arg type="i" direction="in"/><arg type="s" direction="in"/><arg type="v" direction="in"/>
    <arg type="u" direction="in"/></method>
  <method name="EventGroup"><arg type="a(isvu)" direction="in"/><arg type="ai" direction="out"/></method>
  <method name="AboutToShow"><arg type="i" direction="in"/><arg type="b" direction="out"/></method>
  <method name="AboutToShowGroup"><arg type="ai" direction="in"/><arg type="ai" direction="out"/>
    <arg type="ai" direction="out"/></method>
  <signal name="LayoutUpdated"><arg type="u"/><arg type="i"/></signal>
</interface>
</node>'''

state = {'accounts': [], 'autoSwitch': False, 'usage': {}}
revision, conn, loop = 1, None, None


def run(*args):
    try:
        r = subprocess.run(CMD + list(args), capture_output=True, text=True, timeout=30)
        return r.stdout if r.returncode == 0 else None
    except (OSError, subprocess.TimeoutExpired):
        return None


def session_pct(s, name):
    w = ((s.get('usage') or {}).get(name) or {}).get('session')
    return w and w.get('pct')


def label_for(s):
    act = next((a for a in s.get('accounts') or [] if a.get('active')), None)
    if not act:
        return 'claude-switch'
    pct = session_pct(s, act['name'])
    return f"{act['name']} · {pct}%" if pct is not None else act['name']


def items(s):
    out = []
    for i, a in enumerate(s.get('accounts') or []):
        pct = session_pct(s, a['name'])
        text = a['name'] + (f' · {pct}%' if pct is not None else '')
        if a.get('limitedUntil'):
            text += '   (resting until ' + time.strftime('%H:%M', time.localtime(a['limitedUntil'] / 1000)) + ')'
        out.append((ACCOUNT + i, {'label': text, 'toggle-type': 'radio', 'toggle-state': 1 if a.get('active') else 0}))
    if not out:
        out.append((99, {'label': 'No accounts yet. Open the window to add one.', 'enabled': False}))
    return out + [
        (1, {'type': 'separator'}),
        (2, {'label': 'Switch automatically', 'toggle-type': 'checkmark', 'toggle-state': 1 if s.get('autoSwitch') else 0}),
        (4, {'label': 'Open claude-switch'}),
    ]


def props(p):
    return {k: GLib.Variant('b' if isinstance(v, bool) else 'i' if isinstance(v, int) else 's', v) for k, v in p.items()}


def refresh():
    """Reads accounts and cached usage; tells the top bar about what changed. Returns whether the menu changed."""
    global state, revision
    out = run('list', '--json')
    if not out:
        return False
    old_label, old_items = label_for(state), items(state)
    try:
        state = json.loads(out)
    except ValueError:
        return False
    if conn and label_for(state) != old_label:
        conn.emit_signal(None, ITEM, SNI, 'XAyatanaNewLabel', GLib.Variant('(ss)', (label_for(state), label_for(state))))
        conn.emit_signal(None, ITEM, SNI, 'NewToolTip', None)
    changed = items(state) != old_items
    if changed:
        revision += 1
        if conn:
            conn.emit_signal(None, MENU, DBM, 'LayoutUpdated', GLib.Variant('(ui)', (revision, 0)))
    return changed


def clicked(i):
    accounts = state.get('accounts') or []
    if ACCOUNT <= i < ACCOUNT + len(accounts):
        run(accounts[i - ACCOUNT]['name'])
    elif i == 2:
        run('auto', 'off' if state.get('autoSwitch') else 'on')
    elif i == 4:
        subprocess.Popen(CMD + ['ui'], start_new_session=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    refresh()
    return False


def item_prop(_c, _s, _p, _i, name):
    label = label_for(state)
    return {
        'Category': GLib.Variant('s', 'ApplicationStatus'), 'Id': GLib.Variant('s', 'claude-switch'),
        'Title': GLib.Variant('s', 'claude-switch'), 'Status': GLib.Variant('s', 'Active'),
        'IconName': GLib.Variant('s', ICON), 'IconThemePath': GLib.Variant('s', os.path.dirname(ICON)),
        'ToolTip': GLib.Variant('(sa(iiay)ss)', ('', [], 'claude-switch', label)),
        'ItemIsMenu': GLib.Variant('b', True), 'Menu': GLib.Variant('o', MENU),
        'XAyatanaLabel': GLib.Variant('s', label), 'XAyatanaLabelGuide': GLib.Variant('s', label),
    }.get(name)


def item_call(_c, _s, _p, _i, method, _args, inv):
    if method in ('Activate', 'SecondaryActivate'):
        GLib.idle_add(clicked, 4)  # where the top bar sends a plain click, open the window
    inv.return_value(None)


def menu_prop(_c, _s, _p, _i, name):
    return {'Version': GLib.Variant('u', 3), 'TextDirection': GLib.Variant('s', 'ltr'),
            'Status': GLib.Variant('s', 'normal'), 'IconThemePath': GLib.Variant('as', [])}.get(name)


def menu_call(_c, _s, _p, _i, method, args, inv):
    a = args.unpack()
    if method == 'GetLayout':
        kids = [GLib.Variant('(ia{sv}av)', (i, props(p), [])) for i, p in items(state)]
        inv.return_value(GLib.Variant('(u(ia{sv}av))', (revision, (0, {'children-display': GLib.Variant('s', 'submenu')}, kids))))
    elif method == 'GetGroupProperties':
        inv.return_value(GLib.Variant('(a(ia{sv}))', ([(i, props(p)) for i, p in items(state) if not a[0] or i in a[0]],)))
    elif method == 'GetProperty':
        p = dict(items(state)).get(a[0], {})
        inv.return_value(GLib.Variant('(v)', (props(p).get(a[1], GLib.Variant('s', '')),)))
    elif method in ('Event', 'EventGroup'):
        for i, event, *_ in ([a] if method == 'Event' else a[0]):
            if event == 'clicked':
                GLib.idle_add(clicked, i)  # reply first; switching can take a moment
        inv.return_value(None if method == 'Event' else GLib.Variant('(ai)', ([],)))
    elif method == 'AboutToShow':
        inv.return_value(GLib.Variant('(b)', (refresh(),)))
    elif method == 'AboutToShowGroup':
        inv.return_value(GLib.Variant('(aiai)', ([], [])))


def register(c, *_):
    c.call('org.kde.StatusNotifierWatcher', '/StatusNotifierWatcher', 'org.kde.StatusNotifierWatcher',
           'RegisterStatusNotifierItem', GLib.Variant('(s)', (ITEM,)), None, Gio.DBusCallFlags.NONE, -1, None, None)


def acquired(c, _name):
    global conn
    conn = c
    node = Gio.DBusNodeInfo.new_for_xml(XML)
    reg = getattr(c, 'register_object_with_closures2', None) or c.register_object  # the first needs GLib 2.84
    reg(ITEM, node.lookup_interface(SNI), item_call, item_prop, None)
    reg(MENU, node.lookup_interface(DBM), menu_call, menu_prop, None)
    # The top bar may start after us, or restart: register whenever it appears.
    Gio.bus_watch_name_on_connection(c, 'org.kde.StatusNotifierWatcher', Gio.BusNameWatcherFlags.NONE, register, None)


def lost(_c, _name):
    print('claude-switch top-bar icon is already running.' if conn is None else 'Lost the session bus.', file=sys.stderr)
    loop.quit()


def stdin_closed(fd, cond):
    if cond & (GLib.IOCondition.HUP | GLib.IOCondition.ERR) or not os.read(fd, 4096):
        loop.quit()
        return False
    return True


def main():
    global loop
    loop = GLib.MainLoop()
    GLib.io_add_watch(sys.stdin.fileno(), GLib.PRIORITY_DEFAULT, GLib.IOCondition.IN | GLib.IOCondition.HUP | GLib.IOCondition.ERR, stdin_closed)
    refresh()
    Gio.bus_own_name(Gio.BusType.SESSION, 'io.github.jakub_nev.ClaudeSwitch.Tray', Gio.BusNameOwnerFlags.DO_NOT_QUEUE,
                     None, acquired, lost)
    GLib.timeout_add_seconds(60, lambda: (refresh(), True)[1])
    loop.run()


if __name__ == '__main__':
    main()
