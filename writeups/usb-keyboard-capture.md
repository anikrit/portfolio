> **DRAFT:** I filled in the parts I know are true from the challenge and added general background. Replace the sections marked *(your steps)* with exactly what you did, then remove this box and the `draft: true` line in `data/data.js`.

## Challenge overview

A network forensics challenge that provides a **`.pcapng` capture of USB traffic**. The goal is to recover a hidden flag typed on a USB keyboard.

- **Category:** Network / USB forensics
- **Tools:** Wireshark, Python, Scapy
- **Result:** flag recovered with a custom Python / Scapy script

## Background: what is in a USB keyboard capture?

A USB keyboard sends small **HID reports** to the computer every time a key changes. A standard "boot protocol" keyboard report is **8 bytes**:

| Byte | Meaning |
| --- | --- |
| 0 | Modifier keys (bit `0x02` = left Shift, `0x20` = right Shift, `0x01` = left Ctrl ...) |
| 1 | Reserved (always `00`) |
| 2 to 7 | Up to six key codes currently pressed (`00` = no key) |

Key codes are **not ASCII**. For example `0x04` is `a`, `0x05` is `b`, `0x1e` is `1`, `0x28` is Enter and `0x2c` is Space. To get text, you map each code through the HID usage table and apply Shift when the modifier bit is set.

## Step 1: Inspect the capture

*(your steps)* Open the file in Wireshark and filter the traffic from the keyboard device.

```text
usb.transfer_type == 0x01 && usb.endpoint_address.direction == IN
```

Look at the **Leftover Capture Data** (`usb.capdata`) field. Each interrupt transfer carrying 8 bytes is one keyboard report.

## Step 2: Extract the HID reports

One way to dump the report bytes from the command line:

```bash
tshark -r capture.pcapng -Y "usb.capdata && usb.src != host" -T fields -e usb.capdata > reports.txt
head reports.txt
```

*(your steps)* Describe how you extracted the data with Python / Scapy and how you handled the capture's link type.

## Step 3: Decode the keystrokes

Example decoder (a general starting point, **replace with the exact script you used**). It reads one 8-byte report per line, written as 16 hex characters:

```python
#!/usr/bin/env python3
import sys

LOWER = {**{0x04 + i: chr(ord('a') + i) for i in range(26)},
         **{0x1e + i: d for i, d in enumerate("1234567890")},
         0x28: "\n", 0x2b: "\t", 0x2c: " ", 0x2d: "-", 0x2e: "=", 0x2f: "[", 0x30: "]",
         0x31: "\\", 0x33: ";", 0x34: "'", 0x35: "`", 0x36: ",", 0x37: ".", 0x38: "/"}
UPPER = {**{0x04 + i: chr(ord('A') + i) for i in range(26)},
         **{0x1e + i: d for i, d in enumerate("!@#$%^&*()")},
         0x28: "\n", 0x2b: "\t", 0x2c: " ", 0x2d: "_", 0x2e: "+", 0x2f: "{", 0x30: "}",
         0x31: "|", 0x33: ":", 0x34: '"', 0x35: "~", 0x36: "<", 0x37: ">", 0x38: "?"}

def decode(lines):
    text = []
    for line in lines:
        line = line.strip().replace(":", "")
        if len(line) != 16:
            continue
        data = bytes.fromhex(line)
        shift = bool(data[0] & 0x22)          # left or right Shift
        for key in data[2:8]:                  # up to 6 pressed keys
            if key == 0:
                continue
            if key == 0x2a:                    # Backspace
                if text:
                    text.pop()
                continue
            table = UPPER if shift else LOWER
            if key in table:
                text.append(table[key])
    return "".join(text)

print(decode(open(sys.argv[1])))
```

Run it:

```bash
python3 decode.py reports.txt
```

## Step 4: Get the flag

*(your steps)* Show the decoded output and where the flag appears. Avoid pasting the flag if the event asks for no spoilers.

## Lessons learned

- USB HID keyboard reports are tiny and easy to decode once you know the 8-byte layout.
- Shift is a **modifier bit**, not a separate key, so it has to be applied while decoding.
- Handle Backspace, or the recovered text can be wrong.
- *(your steps)* Add anything you would do differently next time.
