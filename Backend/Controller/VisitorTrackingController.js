import UserData from "../models/user_data.js";

// Get visitor IP
function getVisitorIP(req) {
  const headers = req.headers;

  const ip =
    headers["x-vercel-forwarded-for"]?.split(",")[0]?.trim() ||
    headers["x-real-ip"]?.trim() ||
    headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    req.socket.remoteAddress ||
    "Unknown";

  return ip.startsWith("::ffff:") ? ip.substring(7) : ip;
}

// Decode Vercel city header
function decodeCity(value) {
  if (!value) return null;

  try {
    return decodeURIComponent(value.replace(/\+/g, " "));
  } catch {
    return value;
  }
}

// Browser and device detection
function getDeviceInfo(userAgent = "") {
  const ua = userAgent.toLowerCase();

  const browser = ua.includes("edg/")
    ? "Edge"
    : ua.includes("opr/")
    ? "Opera"
    : ua.includes("chrome/")
    ? "Chrome"
    : ua.includes("firefox/")
    ? "Firefox"
    : ua.includes("safari/")
    ? "Safari"
    : "Unknown";

  const os = ua.includes("windows")
    ? "Windows"
    : ua.includes("android")
    ? "Android"
    : ua.includes("iphone") || ua.includes("ipad")
    ? "iOS"
    : ua.includes("mac os")
    ? "macOS"
    : ua.includes("linux")
    ? "Linux"
    : "Unknown";

  const type = /ipad|tablet/i.test(ua)
    ? "Tablet"
    : /mobile|android|iphone/i.test(ua)
    ? "Mobile"
    : "Desktop";

  return {
    browser,
    os,
    type,
    userAgent,
  };
}

// IP geolocation fallback
async function getExternalLocation(ip) {
  const providers = [
    {
      url: `https://ipwho.is/${encodeURIComponent(ip)}`,
      map: (data) => ({
        city: data.city,
        region: data.region,
        country: data.country,
        countryCode: data.country_code,
        continent: data.continent,
        postalCode: data.postal,
        latitude: data.latitude,
        longitude: data.longitude,
        timezone: data.timezone?.id,
        isp: data.connection?.isp,
        organization: data.connection?.org,
      }),
      valid: (data) => data.success === true,
    },
    {
      url: `https://ipapi.co/${encodeURIComponent(ip)}/json/`,
      map: (data) => ({
        city: data.city,
        region: data.region,
        country: data.country_name,
        countryCode: data.country_code,
        continent: data.continent_code,
        postalCode: data.postal,
        latitude: data.latitude,
        longitude: data.longitude,
        timezone: data.timezone,
        isp: data.org,
        organization: data.org,
      }),
      valid: (data) => !data.error && Boolean(data.country_name),
    },
  ];

  for (const provider of providers) {
    try {
      const response = await fetch(provider.url, {
        signal: AbortSignal.timeout(5000),
      });

      if (!response.ok) continue;

      const data = await response.json();

      if (provider.valid(data)) {
        return provider.map(data);
      }
    } catch (error) {
      console.error("Geolocation provider error:", error.message);
    }
  }

  return {};
}

const VisitorTrackingController = {

    tracking : async (req, res) => {

          try {
            const headers = req.headers;
        
            // Get IP
            const ip = getVisitorIP(req);
        
            const userAgent = headers["user-agent"] || "";
        
            // Vercel location headers
            const vercelCity = decodeCity(headers["x-vercel-ip-city"]);
        
            const vercelRegion =
              headers["x-vercel-ip-country-region"] || null;
        
            const vercelCountry =
              headers["x-vercel-ip-country"] || null;
        
            const vercelLatitude =
              headers["x-vercel-ip-latitude"] || null;
        
            const vercelLongitude =
              headers["x-vercel-ip-longitude"] || null;
        
        
            // External geolocation fallback
            let geo = {};
        
            if (
              !vercelCity ||
              !vercelCountry ||
              !vercelLatitude ||
              !vercelLongitude
            ) {
              geo = await getExternalLocation(ip);
            }
        
            // Prefer Vercel data when available
            const city = vercelCity || geo.city || null;
            const region = vercelRegion || geo.region || null;
            const country = vercelCountry || geo.country || null;
        
            const latitude =
              vercelLatitude !== null
                ? Number(vercelLatitude)
                : geo.latitude ?? null;
        
            const longitude =
              vercelLongitude !== null
                ? Number(vercelLongitude)
                : geo.longitude ?? null;
        
            // Save visitor
            const visitor = await UserData.create({
              ip,
        
              location: {
                city,
                region,
                country,
                countryCode: geo.countryCode || null,
                continent: geo.continent || null,
                postalCode: geo.postalCode || null,
                latitude: Number.isFinite(latitude) ? latitude : null,
                longitude: Number.isFinite(longitude) ? longitude : null,
                timezone: geo.timezone || null,
              },
        
              network: {
                isp: geo.isp || null,
                organization: geo.organization || null,
              },
        
              device: getDeviceInfo(userAgent),
        
              page: req.body?.page || null,
        
              referrer: headers.referer || null,
        
              // Vercel location metadata
              vercelCountry,
              vercelRegion,
        
              time: new Date(),
            });
        
        
            return res.status(201).json({
              success: true,
              message: "Visitor tracked successfully",
              visitor,
            });
        
          } catch (error) {
            console.error("Tracking error:", error.message);
        
            return res.status(500).json({
              success: false,
              error: error.message,
            });
          }
        
    } , 

    getVisitors : async (req, res) => {
          try {
            const page = Math.max(1, Number(req.query.page) || 1);
            const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
            const skip = (page - 1) * limit;
        
            const search = String(req.query.search || "").trim();
        
            const filter = {};
        
            if (search) {
              const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
              const regex = new RegExp(safeSearch, "i");
        
              filter.$or = [
                { ip: regex },
                { "location.city": regex },
                { "location.region": regex },
                { "location.country": regex },
                { "device.browser": regex },
                { "device.os": regex },
                { "device.type": regex },
                { page: regex },
              ];
            }
        
            const [
              visitors,
              totalVisitors,
              uniqueIPs,
              mobileVisitors,
              desktopVisitors,
              countries,
            ] = await Promise.all([
              UserData.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
        
              UserData.countDocuments(filter),
        
              UserData.distinct("ip"),
        
              UserData.countDocuments({
                "device.type": "Mobile",
              }),
        
              UserData.countDocuments({
                "device.type": "Desktop",
              }),
        
              UserData.distinct("location.country", {
                "location.country": { $nin: [null, ""] },
              }),
            ]);
        
            return res.status(200).json({
              success: true,
        
              stats: {
                totalVisitors: await UserData.countDocuments(),
                uniqueVisitors: uniqueIPs.length,
                mobileVisitors,
                desktopVisitors,
                totalCountries: countries.length,
              },
        
              pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalVisitors / limit),
                totalRecords: totalVisitors,
                limit,
              },
        
              visitors,
            });
          } catch (error) {
            console.error("Get visitors error:", error);
        
            return res.status(500).json({
              success: false,
              message: "Failed to fetch visitors",
            });
          
        }
    }

}

export default VisitorTrackingController;