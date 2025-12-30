/**
 * IQAir AirVisual API Service
 * 
 * Fetches real-time air quality data from IQAir.
 * Falls back gracefully when API key is not available.
 * 
 * Community Plan: 500 calls/month, 5 req/sec
 * Docs: https://api-docs.iqair.com/
 */

const IQAIR_API_URL = 'https://api.airvisual.com/v2/nearest_city'

export interface AirQualityData {
    pm25: number
    pm10: number
    aqi: number
    source: 'iqair'
    fetchedAt: Date
    cityName?: string
}

export interface FetchError {
    success: false
    error: string
    code: 'NO_API_KEY' | 'RATE_LIMITED' | 'API_ERROR' | 'NETWORK_ERROR' | 'CITY_NOT_FOUND'
}

export type AirQualityResult =
    | { success: true; data: AirQualityData }
    | FetchError

/**
 * Fetch air quality data for a specific location using IQAir API
 * 
 * @param lat - Latitude of the location
 * @param lon - Longitude of the location
 * @returns Air quality data or error
 */
export async function fetchAirQuality(lat: number, lon: number): Promise<AirQualityResult> {
    const apiKey = process.env.IQAIR_API_KEY

    if (!apiKey) {
        return {
            success: false,
            error: 'IQAir API key not configured',
            code: 'NO_API_KEY'
        }
    }

    try {
        const url = `${IQAIR_API_URL}?lat=${lat}&lon=${lon}&key=${apiKey}`
        const response = await fetch(url, {
            next: { revalidate: 3600 } // Cache for 1 hour (conserve API quota)
        })

        if (!response.ok) {
            if (response.status === 429) {
                return {
                    success: false,
                    error: 'API rate limit exceeded (500 calls/month for Community plan)',
                    code: 'RATE_LIMITED'
                }
            }
            return {
                success: false,
                error: `API returned status ${response.status}`,
                code: 'API_ERROR'
            }
        }

        const result = await response.json()

        // IQAir API response structure:
        // {
        //   "status": "success",
        //   "data": {
        //     "city": "Jakarta",
        //     "state": "Jakarta",
        //     "country": "Indonesia",
        //     "location": { "type": "Point", "coordinates": [lon, lat] },
        //     "current": {
        //       "weather": { "ts": "...", "tp": 28, "pr": 1010, "hu": 75, "ws": 2, "wd": 180, "ic": "..." },
        //       "pollution": { "ts": "...", "aqius": 156, "mainus": "p2", "aqicn": 78, "maincn": "p2" }
        //     }
        //   }
        // }

        if (result.status !== 'success') {
            return {
                success: false,
                error: result.data?.message || 'City not found near this location',
                code: 'CITY_NOT_FOUND'
            }
        }

        const current = result.data.current
        const pollution = current.pollution

        // IQAir provides PM2.5 as the main pollutant for aqius
        // They don't provide direct PM2.5/PM10 values in Community plan
        // We'll estimate based on AQI (rough approximation)
        const aqius = pollution.aqius

        // Estimate PM2.5 from US AQI (approximate reverse calculation)
        const estimatedPM25 = estimatePM25FromAQI(aqius)

        return {
            success: true,
            data: {
                pm25: estimatedPM25,
                pm10: Math.round(estimatedPM25 * 1.5), // PM10 is typically 1.5x PM2.5
                aqi: aqius,
                source: 'iqair',
                fetchedAt: new Date(),
                cityName: result.data.city
            }
        }
    } catch (error) {
        console.error('Failed to fetch air quality data:', error)
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Network error',
            code: 'NETWORK_ERROR'
        }
    }
}

/**
 * Estimate PM2.5 concentration from US AQI
 * Based on EPA breakpoints (approximation)
 */
function estimatePM25FromAQI(aqi: number): number {
    if (aqi <= 50) return Math.round(aqi * 0.24)           // 0-12 μg/m³
    if (aqi <= 100) return Math.round(12 + (aqi - 50) * 0.47)  // 12.1-35.4 μg/m³
    if (aqi <= 150) return Math.round(35.4 + (aqi - 100) * 1.1) // 35.5-55.4 μg/m³
    if (aqi <= 200) return Math.round(55.4 + (aqi - 150) * 1.5) // 55.5-150.4 μg/m³
    if (aqi <= 300) return Math.round(150.4 + (aqi - 200) * 1)  // 150.5-250.4 μg/m³
    return Math.round(250.4 + (aqi - 300) * 1.5)           // 250.5+ μg/m³
}

/**
 * Fetch air quality for multiple locations in batch
 * Respects rate limits by adding delays between requests
 * 
 * NOTE: IQAir Community plan has 500 calls/month limit
 * Use sparingly!
 */
export async function fetchAirQualityBatch(
    locations: Array<{ id: number; lat: number; lon: number; name: string }>
): Promise<Array<{ regionId: number; regionName: string; result: AirQualityResult }>> {
    const results: Array<{ regionId: number; regionName: string; result: AirQualityResult }> = []

    for (const location of locations) {
        const result = await fetchAirQuality(location.lat, location.lon)
        results.push({
            regionId: location.id,
            regionName: location.name,
            result
        })

        // Delay between requests (200ms to stay under 5 req/sec limit)
        await new Promise(resolve => setTimeout(resolve, 200))
    }

    return results
}
