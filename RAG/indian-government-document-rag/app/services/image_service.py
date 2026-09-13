from PIL import Image
import io

def process_image(image_path: str) -> dict:
    """
    Processes an image. Resizes if it's too large to save memory/API payload size.
    Returns the image data for Gemini.
    """
    try:
        img = Image.open(image_path)
        
        # Convert to RGB if it has alpha channel
        if img.mode in ('RGBA', 'LA') or (img.mode == 'P' and 'transparency' in img.info):
            bg = Image.new("RGB", img.size, (255, 255, 255))
            bg.paste(img, mask=img.split()[3]) # 3 is the alpha channel
            img = bg
        elif img.mode != 'RGB':
            img = img.convert('RGB')

        # Basic resizing if too huge (Gemini has limits)
        max_size = 2048
        if max(img.size) > max_size:
            img.thumbnail((max_size, max_size), Image.Resampling.LANCZOS)
            
        # Save to bytes
        img_byte_arr = io.BytesIO()
        img.save(img_byte_arr, format='JPEG', quality=85)
        
        return {
            "image_bytes": img_byte_arr.getvalue(),
            "mime_type": "image/jpeg",
            "width": img.width,
            "height": img.height
        }
    except Exception as e:
        print(f"Image processing error: {e}")
        return {
            "error": str(e)
        }
