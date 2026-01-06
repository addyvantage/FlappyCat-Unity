import os
import shutil
import json
import logging
from datetime import datetime
from PIL import Image, ExifTags
from pathlib import Path

# --- Configuration ---
SOURCE_DIR = "Chandigarh"
PHOTOS_ROOT = "photos"
RAW_DIR = os.path.join(PHOTOS_ROOT, "raw")
CLASSIFIED_DIR = os.path.join(PHOTOS_ROOT, "classified")

LOCATIONS = {
    "delhi": {"lat": 28.61, "lon": 77.20, "radius": 0.5}, # ~50km
    "chandigarh": {"lat": 30.73, "lon": 76.77, "radius": 0.2}, # ~20km
    "kasauli": {"lat": 30.90, "lon": 76.96, "radius": 0.15}, # ~15km
}

# Setup Logging
logging.basicConfig(level=logging.INFO, format='%(message)s')
logger = logging.getLogger()

stats = {
    "total_processed": 0,
    "collisions_resolved": 0,
    "ignored_files": 0,
    "by_city": {k: 0 for k in LOCATIONS},
    "unknown_city": 0,
    "missing_gps": 0
}
stats["by_city"]["unknown"] = 0

# --- Helper Functions ---

def ensure_dirs():
    os.makedirs(RAW_DIR, exist_ok=True)
    for city in LOCATIONS:
        os.makedirs(os.path.join(CLASSIFIED_DIR, city), exist_ok=True)
    os.makedirs(os.path.join(CLASSIFIED_DIR, "unknown"), exist_ok=True)

def get_unique_filename(directory, filename):
    name, ext = os.path.splitext(filename)
    counter = 1
    new_filename = filename
    while os.path.exists(os.path.join(directory, new_filename)):
        new_filename = f"{name}_{counter}{ext}"
        counter += 1
    if new_filename != filename:
        stats["collisions_resolved"] += 1
    return new_filename

def get_decimal_from_dms(dms, ref):
    degrees = dms[0]
    minutes = dms[1]
    seconds = dms[2]
    decimal = degrees + (minutes / 60.0) + (seconds / 3600.0)
    if ref in ['S', 'W']:
        decimal = -decimal
    return decimal

def get_exif_data(image_path):
    try:
        img = Image.open(image_path)
        exif = img._getexif()
        if not exif:
            return None, None

        gps_info = {}
        timestamp = None

        for tag, value in exif.items():
            decoded = ExifTags.TAGS.get(tag, tag)
            if decoded == "GPSInfo":
                for t in value:
                    sub_decoded = ExifTags.GPSTAGS.get(t, t)
                    gps_info[sub_decoded] = value[t]
            elif decoded == "DateTimeOriginal":
                timestamp = value

        lat = None
        lon = None
        
        if gps_info:
            if "GPSLatitude" in gps_info and "GPSLatitudeRef" in gps_info:
                lat = get_decimal_from_dms(gps_info["GPSLatitude"], gps_info["GPSLatitudeRef"])
            if "GPSLongitude" in gps_info and "GPSLongitudeRef" in gps_info:
                lon = get_decimal_from_dms(gps_info["GPSLongitude"], gps_info["GPSLongitudeRef"])

        return (lat, lon), timestamp
    except Exception as e:
        logger.warning(f"Error reading EXIF for {image_path}: {e}")
        return None, None

def classify_location(lat, lon):
    if lat is None or lon is None:
        return "unknown"
    
    best_match = "unknown"
    min_dist = float('inf')

    for city, coords in LOCATIONS.items():
        # Simple Euclidean distance approx is sufficient for this scale
        # 1 deg lat ~ 111km. 
        dist = ((lat - coords["lat"])**2 + (lon - coords["lon"])**2)**0.5
        if dist < coords["radius"] and dist < min_dist:
            min_dist = dist
            best_match = city
            
    return best_match

# --- Phased Execution ---

def phase_1_flatten():
    logger.info("--- PHASE 1: FLATTENING ---")
    image_extensions = {'.jpg', '.jpeg', '.png', '.heic', '.webp'}
    
    for root, dirs, files in os.walk(SOURCE_DIR):
        for file in files:
            if file.startswith('.'): continue
            
            ext = os.path.splitext(file)[1].lower()
            if ext in image_extensions:
                src_path = os.path.join(root, file)
                unique_name = get_unique_filename(RAW_DIR, file)
                dst_path = os.path.join(RAW_DIR, unique_name)
                
                shutil.move(src_path, dst_path)
                stats["total_processed"] += 1
            else:
                stats["ignored_files"] += 1

def phase_2_to_4_process_and_classify():
    logger.info("--- PHASE 2-4: PROCESSING & CLASSIFYING ---")
    manifest = []
    
    # Iterate over flattened files
    for filename in os.listdir(RAW_DIR):
        if filename.startswith('.'): continue
        
        file_path = os.path.join(RAW_DIR, filename)
        
        # Phase 2: Metadata
        (lat, lon), timestamp = get_exif_data(file_path)
        if lat is None:
            stats["missing_gps"] += 1
            
        # Phase 3: Classification
        city = classify_location(lat, lon)
        stats["by_city"][city] += 1
        
        # Phase 4: Move
        dst_dir = os.path.join(CLASSIFIED_DIR, city)
        dst_path = os.path.join(dst_dir, filename)
        shutil.move(file_path, dst_path)
        
        manifest.append({
            "filename": filename,
            "city": city,
            "latitude": lat,
            "longitude": lon,
            "timestamp": timestamp,
            "confidence": "high" if lat else "none"
        })
        
    return manifest

def phase_5_manifest(manifest):
    logger.info("--- PHASE 5: MANIFEST ---")
    
    # JSON Manifest
    with open(os.path.join(PHOTOS_ROOT, "photo_manifest.json"), 'w') as f:
        json.dump(manifest, f, indent=2)
        
    # Markdown Plan
    with open(os.path.join(PHOTOS_ROOT, "upload_plan.md"), 'w') as f:
        f.write("# Photo Upload Plan\n\n")
        f.write(f"**Total Photos**: {stats['total_processed']}\n")
        f.write(f"**Missing GPS**: {stats['missing_gps']}\n\n")
        f.write("## Distribution\n")
        for city, count in stats["by_city"].items():
            f.write(f"- **{city.capitalize()}**: {count}\n")
        f.write("\n## Ready for Supabase?\n")
        f.write("Yes. Run the next phase script to upload.")

def main():
    ensure_dirs()
    phase_1_flatten()
    manifest_data = phase_2_to_4_process_and_classify()
    phase_5_manifest(manifest_data)
    
    print("\n✅ PROCESSING COMPLETE")
    print(f"Total processed: {stats['total_processed']}")
    print(f"Ignored: {stats['ignored_files']}")
    print("City distribution:", stats["by_city"])

if __name__ == "__main__":
    main()
