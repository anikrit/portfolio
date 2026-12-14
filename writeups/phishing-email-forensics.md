> **DRAFT:** I filled in the parts I know are true from the challenge and added general techniques. Replace the sections marked *(your steps)* with exactly what you found, then remove this box and the `draft: true` line in `data/data.js`.

## Challenge overview

A forensics challenge built around a suspicious email file, **`Healthcare_company.eml`**, with **four hidden flags** to find.

- **Category:** Email forensics / metadata analysis
- **Environment:** Ubuntu
- **Tools:** `exiftool`, Python, Pillow, command-line decoders
- **Techniques used:** Base64 / ROT13 decoding, EXIF metadata extraction, MIME header analysis, URL spoofing detection

## Background: why .eml files hide so much

An `.eml` file is plain text. It holds the **headers** (who sent it and how it travelled), then one or more **MIME parts** (text, HTML, attachments, inline images). Any of these can carry hidden data or reveal that the message is fake.

## Step 1: Read the raw headers

```bash
less Healthcare_company.eml
grep -iE '^(From|Reply-To|Return-Path|Received|Message-ID|X-)' Healthcare_company.eml
```

Things to compare:

- The **From** name versus the real address, and whether it matches **Return-Path** and **Reply-To**
- The chain of **Received** lines (read from the bottom up) for the real origin
- Any unusual **X-** headers that could hold a clue

*(your steps)* Which header or MIME part gave you the first flag?

## Step 2: Examine the MIME structure

```bash
grep -n -iE 'Content-Type|Content-Transfer-Encoding|boundary|filename' Healthcare_company.eml
```

Each part has its own encoding. Python can list and extract them:

```python
import email
from email import policy

with open("Healthcare_company.eml", "rb") as f:
    msg = email.message_from_binary_file(f, policy=policy.default)

for part in msg.walk():
    print(part.get_content_type(), part.get_filename())
```

## Step 3: Decode hidden text (Base64 and ROT13)

```bash
# Base64
echo 'PASTE_STRING_HERE' | base64 -d

# ROT13
echo 'PASTE_STRING_HERE' | tr 'A-Za-z' 'N-ZA-Mn-za-m'
```

*(your steps)* Show which string was encoded, and in which order you decoded it.

## Step 4: Check image metadata

Attached or inline images can hold flags in their metadata.

```bash
exiftool image.jpg
```

If you need to read or inspect the pixel data, Pillow can help:

```python
from PIL import Image
im = Image.open("image.jpg")
print(im.size, im.mode, im.info)
```

*(your steps)* Which EXIF field held the flag?

## Step 5: Spot the spoofed URL

In phishing mail, the visible link text often does not match the real destination. Compare the link text with the real `href`, and look for **lookalike domains** such as swapped letters, extra words or a different top-level domain.

```bash
grep -oiE 'href="[^"]+"' Healthcare_company.eml
```

*(your steps)* Which link was spoofed, and what gave it away?

## Flags found

| # | Where it was hidden | Technique |
| --- | --- | --- |
| 1 | *(your steps)* | |
| 2 | *(your steps)* | |
| 3 | *(your steps)* | |
| 4 | *(your steps)* | |

## Lessons learned

- Always read the **raw** message, not just the rendered view.
- Encoded strings are often layered, so try more than one decoding.
- Metadata such as EXIF is a classic hiding place.
- In real phishing investigations, the same checks help you spot and report fake emails.
