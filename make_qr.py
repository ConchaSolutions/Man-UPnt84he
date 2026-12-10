"""Generate the QR code PNG/SVG for the guest upload page.
Usage: python3 make_qr.py https://yoursite.com/ivan-and-maena/
"""
import sys, segno
url = sys.argv[1] if len(sys.argv) > 1 else "https://conchasolutions.com/ivan-and-maena/"
q = segno.make(url, error="h")  # high error correction: survives print smudges
q.save("wedding/assets/qr.png", scale=14, border=2)
q.save("wedding/assets/qr.svg", scale=14, border=2)
print("QR saved for", url)
