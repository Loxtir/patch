"""Opens the terminal app in a real terminal, waits for a page, presses q, and expects a clean end.

    python scripts/try-tui.py ~/.local/bin/patch-tui

On Windows it needs pywinpty, for a terminal to open it in.
"""

import re
import sys
import threading
import time

COLUMNS, ROWS = 120, 32
app = sys.argv[1]
screen = ""


def windows():
    import winpty

    p = winpty.PtyProcess.spawn([app, "cli/cli"], dimensions=(ROWS, COLUMNS))
    return (lambda: p.read(65536)), p.write, p.wait


def posix():
    import fcntl, os, pty, struct, termios

    pid, fd = pty.fork()
    if pid == 0:
        os.environ["TERM"] = "xterm-256color"
        os.execv(app, [app, "cli/cli"])
    fcntl.ioctl(fd, termios.TIOCSWINSZ, struct.pack("HHHH", ROWS, COLUMNS, 0, 0))
    read = lambda: os.read(fd, 65536).decode("utf-8", "replace")
    return read, (lambda s: os.write(fd, s.encode())), (lambda: os.waitstatus_to_exitcode(os.waitpid(pid, 0)[1]))


read, write, wait = windows() if sys.platform == "win32" else posix()


def follow():
    global screen
    try:
        while text := read():
            screen += text
    except (EOFError, OSError):
        pass


def fail(why):
    print(f"::error::the terminal app {why}. It drew:\n{shown()[-3000:]}")
    sys.stdout.flush()
    import os

    os._exit(1)


# What was drawn, without where and in which colour.
shown = lambda: re.sub(r"\x1b(\[[0-9;:?<=>]*[ -/]*[@-~]|[\]P_][^\x07\x1b]*(\x07|\x1b\\)?|.)", " ", screen)

threading.Thread(target=follow, daemon=True).start()
until = time.time() + 40
while not ("Languages" in shown() and "Pull requests" in shown()):
    if time.time() > until:
        fail("showed no repository")
    time.sleep(0.2)
write("q")
ended = []
threading.Thread(target=lambda: ended.append(wait()), daemon=True).start()
until = time.time() + 10
while not ended:
    if time.time() > until:
        fail("didn't quit")
    time.sleep(0.05)
if ended[0] != 0:
    fail(f"ended with {ended[0]}")
print("The terminal app shows a repository and quits.")
