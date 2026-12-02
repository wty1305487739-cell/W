"""Create a small display copy of the existing logo; preserve original brand PNG."""
from pathlib import Path
from PIL import Image
import hashlib,json

folder=Path(__file__).resolve().parents[1]/'public/assets/brand'
source=folder/'taobai-logo-red-v1.png'
original=source.read_bytes()
with Image.open(source) as image:
    image=image.convert('RGBA')
    image.thumbnail((512,256),Image.Resampling.LANCZOS)
    from io import BytesIO
    data=BytesIO();image.save(data,'WEBP',lossless=True,method=6)
    encoded=data.getvalue()
    name='taobai-logo-display-'+hashlib.sha256(encoded).hexdigest()[:12]+'.webp'
    (folder/name).write_bytes(encoded)
    manifest={'source':source.name,'source_sha256':hashlib.sha256(original).hexdigest(),'source_bytes':len(original),'display':name,'display_bytes':len(encoded),'width':image.width,'height':image.height}
(folder/'logo-display.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(manifest,ensure_ascii=False))
