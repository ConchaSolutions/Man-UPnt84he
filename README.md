# Concha Solutions digital business card

`card/` is a standalone page for https://conchasolutions.com/card/

## Upload
In your hosting File Manager (or FTP), open the WordPress root (the folder with `wp-config.php`,
often `public_html`) and upload the `card` folder there, including the hidden `.htaccess` file.

## Write the NFC tag
In the NFC Tools app: Write > Add a record > URL > `https://conchasolutions.com/card/` > Write.
Test on iPhone and Android before locking a tag (locking is permanent).

## Edit
Contact details are in `card/index.html` and `card/concha-solutions.vcf`; change both.

`card-qr.png` is a QR code for the same address.
