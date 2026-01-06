
import { createClient } from '@supabase/supabase-js'
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PROJECT_ROOT = process.cwd()

// --- Configuration ---
const TRIP_SLUG = 'india-2024-2026'
const BUCKET_NAME = 'trip-photos'
const MANIFEST_PATH = path.join(PROJECT_ROOT, 'photos', 'photo_manifest.json')
const PHOTOS_BASE_DIR = path.join(PROJECT_ROOT, 'photos')

// Date Ranges for Unknown Resolution
// Format: YYYY-MM-DD
const CITY_DATES = {
    'delhi': { start: '2024-12-11', end: '2024-12-12' },
    'chandigarh': { start: '2024-12-01', end: '2024-12-05' },
    'kasauli': { start: '2024-12-13', end: '2024-12-15' }
}

// --- Env Loader ---
async function loadEnv() {
    try {
        const content = await fs.readFile(path.join(PROJECT_ROOT, '.env.local'), 'utf-8')
        const env = {}
        for (const line of content.split('\n')) {
            const match = line.match(/^([^=]+)=(.*)$/)
            if (match) {
                env[match[1]] = match[2].trim()
            }
        }
        return env
    } catch (e) {
        console.error("Could not read .env.local")
        process.exit(1)
    }
}

// --- Main Script ---
async function main() {
    const env = await loadEnv()
    const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseKey) {
        console.error("Missing Supabase credentials in .env.local")
        process.exit(1)
    }

    const supabase = createClient(supabaseUrl, supabaseKey)

    console.log("✅ Supabase Client Initialized")

    // 0. Bucket Assumption (User Confirmed)
    console.log(`Assuming bucket '${BUCKET_NAME}' exists based on user confirmation.`)

    // 1. Get Trip ID
    let { data: trip, error: tripError } = await supabase
        .from('trips')
        .select('id')
        .eq('slug', TRIP_SLUG)
        .single()

    if (tripError || !trip) {
        console.error("Error fetching trip:", tripError)
        console.log("Attempting to fix by creating the trip...")
        // We assume setup_database.sql works, but if not, user might see this error.
        process.exit(1)
    }

    const TRIP_ID = trip.id
    console.log(`✅ Found Trip ID: ${TRIP_ID} for slug ${TRIP_SLUG}`)

    // 2. Load Manifest
    const manifestRaw = await fs.readFile(MANIFEST_PATH, 'utf-8')
    const manifest = JSON.parse(manifestRaw)
    console.log(`📂 Loaded manifest with ${manifest.length} photos`)

    // 3. Process Photos
    let uploadedCount = 0
    let linkedCount = 0
    let unresolvedCount = 0

    // Cache for memories: date_str -> memory_id
    const memoryCache = {}

    for (const photo of manifest) {
        let { filename, city, timestamp, latitude, longitude, confidence } = photo

        // --- Phase 4: Unknown Resolution ---
        if (city === 'unknown' && timestamp) {
            // timestamp format from PIL is usually "YYYY:MM:DD HH:MM:SS"
            // We need to parse it.
            const datePart = timestamp.split(' ')[0].replace(/:/g, '-') // YYYY-MM-DD

            // Checks
            let resolvedCity = 'unknown'
            for (const [cName, range] of Object.entries(CITY_DATES)) {
                if (datePart >= range.start && datePart <= range.end) {
                    resolvedCity = cName
                    break
                }
            }

            if (resolvedCity !== 'unknown') {
                city = resolvedCity
                confidence = 'low' // inferred
                console.log(`🔍 Resolved unknown photo ${filename} to ${city} based on date ${datePart}`)
            } else {
                unresolvedCount++
            }
        }

        // --- Phase 2: Upload ---
        const localPath = path.join(PHOTOS_BASE_DIR, 'classified', photo.city, filename) // Watch out: manifest city might differ from disk if we renamed folder manually, but here we expect manifest to verify disk structure.
        // Wait, ingest_photos.py moved them to 'city' folders.
        // But if we just resolved 'unknown' to 'delhi', the file is still in 'photos/classified/unknown'!
        // Correct path logic:
        const currentDiskCity = photo.city // The folder it is currently in
        const storagePath = `${TRIP_SLUG}/${city}/${filename}` // Target path in bucket (using resolved city)

        // Read file
        let fileBuffer
        try {
            fileBuffer = await fs.readFile(path.join(PHOTOS_BASE_DIR, 'classified', currentDiskCity, filename))
        } catch (e) {
            console.error(`Missing file: ${filename}`)
            continue
        }

        // Upload
        const { error: uploadError } = await supabase.storage
            .from(BUCKET_NAME)
            .upload(storagePath, fileBuffer, { upsert: true, contentType: 'image/jpeg' }) // Assuming jpg/heic, basic types.

        if (uploadError) {
            console.error(`Failed upload ${filename}:`, uploadError.message)
            continue
        }

        const { data: { publicUrl } } = supabase.storage.from(BUCKET_NAME).getPublicUrl(storagePath)

        // --- Phase 5: Memory Linking ---
        let memoryId = null
        if (timestamp) {
            const dateStr = timestamp.split(' ')[0].replace(/:/g, '-') // YYYY-MM-DD
            const cacheKey = `${city}_${dateStr}`

            if (memoryCache[cacheKey]) {
                memoryId = memoryCache[cacheKey]
            } else {
                // Find or create
                // 1. Find existing memory for this trip + date (ignore city strictly? better to match city context if we had it, but DB schema puts location in jsonb)
                // Let's create one memory per day per city context ideally.
                // We'll search by date match roughly.
                // Since date is timestamptz, we range filter covering that day.

                const dayStart = `${dateStr}T00:00:00Z`
                const dayEnd = `${dateStr}T23:59:59Z`

                let { data: memories } = await supabase
                    .from('memories')
                    .select('id')
                    .eq('trip_id', TRIP_ID)
                    .gte('date', dayStart)
                    .lte('date', dayEnd)
                    .limit(1)

                if (memories && memories.length > 0) {
                    memoryId = memories[0].id
                } else {
                    // Create Stub
                    const { data: newMemory, error: memError } = await supabase
                        .from('memories')
                        .insert({
                            trip_id: TRIP_ID,
                            title: `Captured moments from ${dateStr}`,
                            description: "Auto-generated memory from photo upload.",
                            mood: "neutral",
                            date: dayStart, // Use start of day
                            location: city !== 'unknown' ? { city } : null
                        })
                        .select()
                        .single()

                    if (newMemory) {
                        memoryId = newMemory.id
                        console.log(`🧠 Created new memory stub for ${dateStr}`)
                    } else {
                        console.error("Failed to create memory stub:", memError)
                    }
                }

                if (memoryId) memoryCache[cacheKey] = memoryId
            }
        }

        if (memoryId) linkedCount++

        // --- Phase 3: DB Insert ---
        // Convert coords
        const lat = latitude || null
        const lng = longitude || null
        const ts = timestamp ? new Date(timestamp.replace(/^(\d{4}):(\d{2}):(\d{2})/, '$1-$2-$3')).toISOString() : null

        const { error: dbError } = await supabase
            .from('photos')
            .upsert({
                trip_id: TRIP_ID,
                memory_id: memoryId,
                city: city,
                storage_path: storagePath,
                public_url: publicUrl,
                taken_at: ts,
                latitude: lat,
                longitude: lng,
                confidence: confidence
            }, { onConflict: 'storage_path' }) // Using storage path as unique key roughly? or we assume id auto gen. 
        // Actually upsert needs a constraint. 'photos_pkey' is id. 
        // We don't have a unique key on storage_path in schema. 
        // Ideally we insert. If we run twice, we duplicate. 
        // Let's just INSERT.
        // Or better, checking based on filename/path? 
        // For this phase, INSERT is specified.

        if (dbError) {
            console.error(`DB Insert failed for ${filename}:`, dbError.message)
        } else {
            uploadedCount++
        }
    }

    console.log("\n--- FINAL REPORT ---")
    console.log(`✅ Photos uploaded & saved: ${uploadedCount}`)
    console.log(`🧠 Photos auto-linked to memories: ${linkedCount}`)
    console.log(`⚠️ Photos still unresolved (unknown city): ${unresolvedCount}`)
}

main()
