
import React, { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  ZoomControl,
} from "react-leaflet";

import {
  Users,
  Globe2,
  MapPin,
  Activity,
  Search,
  RefreshCw,
  Eye,
  Clock,
  Monitor,
  Smartphone,
  Tablet,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import "leaflet/dist/leaflet.css";

// ==========================================
// HELPERS
// ==========================================

const formatDate = (date) => {
  if (!date) return "Unknown";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getLocation = (visitor) => visitor.location || visitor;
const getDeviceInfo = (visitor) => visitor.device || {};
const getNetworkInfo = (visitor) => visitor.network || {};
const getUserAgent = (visitor) =>
  getDeviceInfo(visitor).userAgent || visitor.userAgent || "";

const getDevice = (visitor) => {
  const deviceType = getDeviceInfo(visitor).type;
  if (["Desktop", "Mobile", "Tablet"].includes(deviceType)) return deviceType;

  const userAgent = getUserAgent(visitor);
  if (/ipad|tablet/i.test(userAgent)) return "Tablet";
  if (/mobile|android|iphone/i.test(userAgent)) return "Mobile";
  return "Desktop";
};

const getBrowser = (visitor) => {
  const browser = getDeviceInfo(visitor).browser;
  if (browser) return browser;

  const ua = getUserAgent(visitor);
  if (/edg/i.test(ua)) return "Edge";
  if (/opr|opera/i.test(ua)) return "Opera";
  if (/chrome/i.test(ua)) return "Chrome";
  if (/firefox/i.test(ua)) return "Firefox";
  if (/safari/i.test(ua)) return "Safari";
  return "Unknown";
};

const hasCoordinates = (visitor) => {
  const { latitude, longitude } = getLocation(visitor);
  const lat = Number(latitude);
  const lng = Number(longitude);

  return (
    latitude !== null &&
    latitude !== undefined &&
    latitude !== "" &&
    longitude !== null &&
    longitude !== undefined &&
    longitude !== "" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
};

// ==========================================
// STAT CARD
// ==========================================

const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
  <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>

        <h2 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
          {value}
        </h2>

        <p className="mt-2 text-xs text-gray-400">{subtitle}</p>
      </div>

      <div className={`rounded-xl p-3 ${color}`}>
        <Icon size={23} />
      </div>
    </div>
  </div>
);

// ==========================================
// VISITOR MAP
// ==========================================

const VisitorMap = ({ visitors }) => {
  const mappedVisitors = visitors.filter(hasCoordinates);

  const center = useMemo(() => {
    if (!mappedVisitors.length) return [20, 0];

    const lat =
      mappedVisitors.reduce(
        (sum, visitor) => sum + Number(getLocation(visitor).latitude),
        0
      ) / mappedVisitors.length;

    const lng =
      mappedVisitors.reduce(
        (sum, visitor) => sum + Number(getLocation(visitor).longitude),
        0
      ) / mappedVisitors.length;

    return [lat, lng];
  }, [visitors]);

  return (
    <div className="relative h-[480px] w-full overflow-hidden rounded-2xl">
      <MapContainer
        center={center}
        zoom={mappedVisitors.length === 1 ? 5 : 2}
        scrollWheelZoom={true}
        zoomControl={false}
        className="h-full w-full z-0"
      >
        <ZoomControl position="bottomright" />

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {mappedVisitors.map((visitor, index) => {
          const location = getLocation(visitor);

          return (
            <CircleMarker
              key={visitor._id || index}
              center={[
                Number(location.latitude),
                Number(location.longitude),
              ]}
              radius={8}
              pathOptions={{
                color: "#ffffff",
                weight: 2,
                fillColor: "#6366f1",
                fillOpacity: 0.9,
              }}
            >
              <Popup>
                <div className="min-w-[190px] space-y-2 text-sm">
                  <h3 className="font-bold text-gray-900">
                    {location.city || "Unknown City"}
                  </h3>

                  <p className="text-gray-600">
                    {location.region || "Unknown Region"},{" "}
                    {location.country || "Unknown Country"}
                  </p>

                  <div className="border-t pt-2">
                    <p>
                      <strong>IP:</strong> {visitor.ip || "Unknown"}
                    </p>

                    <p>
                      <strong>Page:</strong> {visitor.page || "/"}
                    </p>

                    <p>
                      <strong>Visited:</strong>{" "}
                      {formatDate(visitor.time || visitor.createdAt)}
                    </p>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>

      <div className="absolute left-4 top-4 z-[1000] rounded-xl border border-gray-200 bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold text-gray-800">
            {mappedVisitors.length} Mapped Visitors
          </span>
        </div>
      </div>

      {mappedVisitors.length === 0 && (
        <div className="absolute inset-0 z-[500] flex items-center justify-center bg-white/70 p-5">
          <div className="rounded-2xl bg-white p-6 text-center shadow-lg">
            <MapPin className="mx-auto mb-3 text-indigo-500" size={32} />

            <h3 className="font-bold text-gray-900">
              No location data available
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Visitors will appear here when valid coordinates are collected.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

// ==========================================
// MAIN DASHBOARD
// ==========================================

const VisitorTracker = () => {
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedVisitorId, setExpandedVisitorId] = useState(null);

  const [search, setSearch] = useState("");
  const [countryFilter, setCountryFilter] = useState("All");

  const [lastUpdated, setLastUpdated] = useState(null);

  // ========================================
  // FETCH VISITORS
  // ========================================

  const fetchVisitors = async () => {
    try {
      setError("");

      const token = localStorage.getItem("adminToken");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/visitors`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("adminToken");
        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to fetch visitor information");
      }

      const data = await response.json();

      setVisitors(
        Array.isArray(data.visitors) ? data.visitors : []
      );

      setLastUpdated(new Date());
    } catch (err) {
      console.error("Visitor fetching error:", err);
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVisitors();
  }, []);

  // ========================================
  // ANALYTICS
  // ========================================

  const analytics = useMemo(() => {
    const countries = new Set(
      visitors
        .map((visitor) => getLocation(visitor).country)
        .filter(Boolean)
    );

    const cities = new Set(
      visitors
        .map((visitor) => getLocation(visitor).city)
        .filter(Boolean)
    );

    const mapped = visitors.filter(hasCoordinates);

    return {
      total: visitors.length,
      countries: countries.size,
      cities: cities.size,
      mapped: mapped.length,
    };
  }, [visitors]);

  // ========================================
  // FILTERS
  // ========================================

  const countryOptions = useMemo(() => {
    return [
      "All",
      ...new Set(
        visitors
          .map((visitor) => getLocation(visitor).country)
          .filter(Boolean)
      ),
    ];
  }, [visitors]);

  const filteredVisitors = useMemo(() => {
    return visitors.filter((visitor) => {
      const query = search.toLowerCase();
      const location = getLocation(visitor);
      const device = getDeviceInfo(visitor);
      const network = getNetworkInfo(visitor);

      const matchesSearch = [
        visitor.ip,
        location.city,
        location.region,
        location.country,
        visitor.page,
        visitor.referrer,
        network.isp,
        network.organization,
        device.browser,
        device.os,
        device.type,
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      );

      const matchesCountry =
        countryFilter === "All" ||
        location.country === countryFilter;

      return matchesSearch && matchesCountry;
    });
  }, [visitors, search, countryFilter]);

  // ========================================
  // DEVICE ANALYTICS
  // ========================================

  const deviceStats = useMemo(() => {
    const stats = {
      Desktop: 0,
      Mobile: 0,
      Tablet: 0,
    };

    visitors.forEach((visitor) => {
      stats[getDevice(visitor)]++;
    });

    return stats;
  }, [visitors]);

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f8fc]">
        <div className="text-center">
          <RefreshCw
            className="mx-auto animate-spin text-indigo-600"
            size={35}
          />

          <p className="mt-4 font-medium text-gray-600">
            Loading visitor analytics...
          </p>
        </div>
      </div>
    );
  }

  // ========================================
  // DASHBOARD UI
  // ========================================

  return (
    <div className="min-h-screen bg-[#f7f8fc] p-4 sm:p-6 lg:p-8">

      <div className="mx-auto max-w-[1600px] space-y-7">

        {/* HEADER */}

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div>
            <div className="mb-2 flex items-center gap-2">
              <div className="rounded-lg bg-indigo-100 p-2 text-indigo-600">
                <Activity size={20} />
              </div>

              <span className="text-xs font-bold uppercase tracking-[2px] text-indigo-600">
                Analytics Overview
              </span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Visitor Analytics
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Monitor your portfolio visitors and their locations.
            </p>
          </div>

          <div className="flex items-center gap-3">

            <div className="hidden text-right sm:block">
              <p className="text-xs text-gray-400">Last updated</p>

              <p className="text-sm font-semibold text-gray-700">
                {lastUpdated
                  ? lastUpdated.toLocaleTimeString()
                  : "Not available"}
              </p>
            </div>

            <button
              onClick={() => {
                setLoading(true);
                fetchVisitors();
              }}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
            >
              <RefreshCw size={17} />
              Refresh
            </button>

          </div>
        </div>

        {/* ERROR */}

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* STATISTICS */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            title="Total Visitors"
            value={analytics.total}
            subtitle="Records in the current dataset"
            icon={Users}
            color="bg-blue-100 text-blue-600"
          />

          <StatCard
            title="Countries"
            value={analytics.countries}
            subtitle="Unique countries recorded"
            icon={Globe2}
            color="bg-purple-100 text-purple-600"
          />

          <StatCard
            title="Cities"
            value={analytics.cities}
            subtitle="Unique cities recorded"
            icon={MapPin}
            color="bg-orange-100 text-orange-600"
          />

          <StatCard
            title="Mapped Visitors"
            value={analytics.mapped}
            subtitle="Records with valid coordinates"
            icon={Activity}
            color="bg-green-100 text-green-600"
          />

        </div>

        {/* MAP */}

        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">

            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Global Visitor Map
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Explore the geographical distribution of your visitors.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span className="h-3 w-3 rounded-full bg-indigo-500" />
              Visitor location
            </div>

          </div>

          <div className="p-3 sm:p-5">
            <VisitorMap visitors={filteredVisitors} />
          </div>

        </section>

        {/* DEVICE ANALYTICS */}

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">

          <h2 className="mb-5 text-lg font-bold text-gray-900">
            Device Overview
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">

            {[
              {
                name: "Desktop",
                count: deviceStats.Desktop,
                icon: Monitor,
                color: "bg-blue-500",
              },
              {
                name: "Mobile",
                count: deviceStats.Mobile,
                icon: Smartphone,
                color: "bg-purple-500",
              },
              {
                name: "Tablet",
                count: deviceStats.Tablet,
                icon: Tablet,
                color: "bg-orange-500",
              },
            ].map((device) => {
              const Icon = device.icon;

              const percentage = analytics.total
                ? (device.count / analytics.total) * 100
                : 0;

              return (
                <div key={device.name} className="rounded-xl bg-gray-50 p-4">

                  <div className="flex items-center justify-between">

                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-white p-3 shadow-sm">
                        <Icon size={20} className="text-gray-700" />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-gray-700">
                          {device.name}
                        </p>

                        <p className="text-xs text-gray-400">
                          {device.count} visitors
                        </p>
                      </div>
                    </div>

                    <span className="font-bold text-gray-800">
                      {percentage.toFixed(1)}%
                    </span>

                  </div>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-200">
                    <div
                      className={`h-full rounded-full ${device.color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                </div>
              );
            })}

          </div>

        </section>

        {/* VISITOR TABLE */}

        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">

            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Recent Visitors
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Browse your recorded visitor activity.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">

              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={17}
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search visitors..."
                  className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 sm:w-64"
                />
              </div>

              <select
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
                className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
              >
                {countryOptions.map((country) => (
                  <option key={country} value={country}>
                    {country === "All" ? "All Countries" : country}
                  </option>
                ))}
              </select>

            </div>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full min-w-[1000px] text-left">

              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-5 py-4">Visitor</th>
                  <th className="px-5 py-4">Location</th>
                  <th className="px-5 py-4">Device / Browser</th>
                  <th className="px-5 py-4">Page</th>
                  <th className="px-5 py-4">Visit Time</th>
                  <th className="px-5 py-4">Map</th>
                  <th className="px-5 py-4">Details</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">

                {filteredVisitors.map((visitor, index) => {
                  const location = getLocation(visitor);
                  const deviceInfo = getDeviceInfo(visitor);
                  const network = getNetworkInfo(visitor);
                  const device = getDevice(visitor);
                  const visitorId = visitor._id || `${visitor.ip || "visitor"}-${index}`;
                  const isExpanded = expandedVisitorId === visitorId;
                  const details = [
                    ["IP address", visitor.ip],
                    ["City", location.city],
                    ["Region", location.region],
                    ["Country", location.country],
                    ["Country code", location.countryCode],
                    ["Continent", location.continent],
                    ["Postal code", location.postalCode],
                    ["Latitude", location.latitude],
                    ["Longitude", location.longitude],
                    ["Timezone", location.timezone],
                    ["ISP", network.isp],
                    ["Organization", network.organization],
                    ["Browser", getBrowser(visitor)],
                    ["Operating system", deviceInfo.os],
                    ["Device type", device],
                    ["User agent", getUserAgent(visitor)],
                    ["Page", visitor.page],
                    ["Referrer", visitor.referrer],
                    ["Vercel country", visitor.vercelCountry],
                    ["Vercel region", visitor.vercelRegion],
                    ["Visit time", formatDate(visitor.time)],
                    ["Record created", formatDate(visitor.createdAt)],
                  ];

                  return (
                    <React.Fragment key={visitorId}>
                      <tr className="transition hover:bg-gray-50">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                              <Users size={18} />
                            </div>

                            <div>
                              <p className="font-semibold text-gray-800">
                                {visitor.ip || "Unknown IP"}
                              </p>

                              <p className="text-xs text-gray-400">
                                Visitor #{index + 1}
                              </p>
                            </div>

                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-medium text-gray-800">
                            {location.city || "Unknown"}
                          </p>

                          <p className="text-xs text-gray-400">
                            {[location.region, location.country]
                              .filter(Boolean)
                              .join(", ") || "Location unavailable"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-medium text-gray-700">
                            {device}
                          </p>

                          <p className="text-xs text-gray-400">
                            {getBrowser(visitor)}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs text-gray-600">
                            {visitor.page || "/"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Clock size={15} />
                            {formatDate(visitor.time || visitor.createdAt)}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          {hasCoordinates(visitor) ? (
                            <a
                              href={`https://www.google.com/maps?q=${location.latitude},${location.longitude}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-100"
                            >
                              <MapPin size={14} />
                              View
                              <ExternalLink size={12} />
                            </a>
                          ) : (
                            <span className="text-xs text-gray-400">
                              No coordinates
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() =>
                              setExpandedVisitorId(isExpanded ? null : visitorId)
                            }
                            className="inline-flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-200"
                          >
                            <Eye size={14} />
                            {isExpanded ? "Hide" : "Details"}
                          </button>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr className="bg-indigo-50/50">
                          <td colSpan={7} className="px-5 py-5">
                            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                              {details.map(([label, value]) => (
                                <div key={label} className="min-w-0">
                                  <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    {label}
                                  </dt>
                                  <dd className="mt-1 break-words text-sm text-gray-800">
                                    {value === null || value === undefined || value === ""
                                      ? "Not available"
                                      : String(value)}
                                  </dd>
                                </div>
                              ))}
                            </dl>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}

              </tbody>

            </table>

            {filteredVisitors.length === 0 && (
              <div className="p-12 text-center">
                <Search className="mx-auto mb-3 text-gray-300" size={35} />

                <h3 className="font-semibold text-gray-700">
                  No visitors found
                </h3>

                <p className="mt-1 text-sm text-gray-400">
                  Try changing your search or country filter.
                </p>
              </div>
            )}

          </div>

          <div className="border-t border-gray-100 px-5 py-4 text-sm text-gray-500">
            Showing {filteredVisitors.length} of {visitors.length} visitors
          </div>

        </section>

        {/* FOOTER */}

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-gray-400">

          <div className="flex items-center gap-2">
            <ShieldCheck size={15} className="text-green-500" />
            Authenticated analytics dashboard
          </div>

          <p>Portfolio Visitor Tracking System</p>

        </div>

      </div>
    </div>
  );
};

export default VisitorTracker;
