import React, { useEffect, useState, useMemo } from "react";
import { NavLink } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Tooltip } from "react-leaflet";
import { Loader2 } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import api from "../../services/api";

// Create custom icons since Leaflet default icons can be broken in Vite without extra config
const createCustomIcon = (color) => {
  return L.divIcon({
    className: "custom-icon",
    html: `
      <svg width="32" height="32" viewBox="0 0 24 24" fill="${color}" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" class="lucide lucide-map-pin">
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
        <circle cx="12" cy="10" r="3"/>
      </svg>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

const solicitationIcon = createCustomIcon("#dc2626"); // red-600
const donationIcon = createCustomIcon("#2563eb"); // blue-600

// Coord for common hit RS cities
const cityCoordinates = {
  "Porto Alegre": [-30.0346, -51.2177],
  Canoas: [-29.9174, -51.1837],
  "Eldorado do Sul": [-30.0039, -51.3148],
  "São Leopoldo": [-29.7571, -51.1444],
  "Novo Hamburgo": [-29.6841, -51.1328],
  Lajeado: [-29.4671, -51.9619],
  Guaíba: [-30.1118, -51.3283],
  Cachoeirinha: [-29.9497, -51.0936],
  Esteio: [-29.8517, -51.1853],
  "Sapucaia do Sul": [-29.8291, -51.1481],
  "Cruzeiro do Sul": [-29.5135, -51.9868],
  Estrela: [-29.5028, -51.9631],
  "Roca Sales": [-29.2842, -51.8706],
  Muçum: [-29.1678, -51.8717],
  Pelotas: [-31.7654, -52.3376],
  "Santa Maria": [-29.6842, -53.8069],
  "Rio Grande": [-32.0305, -52.0984],
};

function getCityCoords(itemQuery, isCep, coordsData) {
  if (isCep) {
    return coordsData[`cep:${itemQuery}`] || null;
  }
  // exact math or fuzzy match
  const match = Object.entries(coordsData).find(
    ([name]) => name.toLowerCase() === itemQuery.trim().toLowerCase(),
  );
  return match ? match[1] : null;
}

export default function MapPage() {
  const [requests, setRequests] = useState([]);
  const [donations, setDonations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  // Store coordinates by cep and city
  const [dynamicCoords, setDynamicCoords] = useState(cityCoordinates);

  useEffect(() => {
    setIsLoading(true);
    Promise.all([api.get("/pedidos"), api.get("/donations")])
      .then(async ([reqRes, donRes]) => {
        const fetchedReqs =
          reqRes?.data?.requests || reqRes?.data?.pedidos || [];
        const fetchedDons =
          donRes?.data?.donations || donRes?.data?.doacoes || [];

        setRequests(fetchedReqs);
        setDonations(fetchedDons);

        // Collect unique cities and ceps
        const locationQueries = new Set();

        const addQuery = (item) => {
          if (item.cep && item.cep.trim().length >= 8) {
            // Basic validation for valid CEP
            locationQueries.add(`cep:${item.cep.replace(/\D/g, "")}`);
          } else if (item.city) {
            locationQueries.add(`city:${item.city.trim()}`);
          }
        };

        fetchedReqs.forEach(addQuery);
        fetchedDons.forEach(addQuery);

        const newCoords = { ...cityCoordinates };
        let newCoordsFound = false;

        for (const query of Array.from(locationQueries)) {
          let exists = false;

          if (query.startsWith("cep:")) {
            const cep = query.split(":")[1];
            exists = !!newCoords[`cep:${cep}`];
            if (!exists) {
              try {
                await new Promise((r) => setTimeout(r, 250)); // Respect Nominatim rate limit
                const res = await fetch(
                  `https://nominatim.openstreetmap.org/search?postalcode=${cep}&country=Brazil&format=json&limit=1`,
                );
                const data = await res.json();
                if (data && data.length > 0) {
                  newCoords[`cep:${cep}`] = [
                    parseFloat(data[0].lat),
                    parseFloat(data[0].lon),
                  ];
                  newCoordsFound = true;
                }
              } catch (e) {
                console.error("Could not geocode cep", cep, e);
              }
            }
          } else if (query.startsWith("city:")) {
            const city = query.split(":")[1];
            const lowerCity = city.toLowerCase();
            exists = Object.keys(newCoords).some(
              (k) => k.toLowerCase() === lowerCity,
            );
            if (!exists) {
              try {
                await new Promise((r) => setTimeout(r, 250)); // Respect Nominatim rate limit
                const res = await fetch(
                  `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city + ", Rio Grande do Sul, Brazil")}&format=json&limit=1`,
                );
                const data = await res.json();
                if (data && data.length > 0) {
                  newCoords[city] = [
                    parseFloat(data[0].lat),
                    parseFloat(data[0].lon),
                  ];
                  newCoordsFound = true;
                }
              } catch (e) {
                console.error("Could not geocode city", city, e);
              }
            }
          }
        }

        if (newCoordsFound) {
          setDynamicCoords(newCoords);
        }
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setIsLoading(false);
      });
  }, []);

  const navLinks = [
    { name: "Painel", path: "/dashboard" },
    { name: "Doações", path: "/donations" },
    { name: "Solicitações", path: "/requests" },
    { name: "Mapa", path: "/map" },
  ];

  const mapCenter = [-30.0346, -51.2177]; // Default to POA

  // Add small random offets so multiple markers in the same city don't completely overlap
  const getOffsetCoord = (base) => {
    const offset1 = (Math.random() - 0.5) * 0.015;
    const offset2 = (Math.random() - 0.5) * 0.015;
    return [base[0] + offset1, base[1] + offset2];
  };

  const [activeTab, setActiveTab] = useState("all");

  const mapData = useMemo(() => {
    const data = [];

    // Create mapping helper
    const processItems = (items, type) => {
      items.forEach((item) => {
        let coord = null;
        if (item.cep && item.cep.trim().length >= 8) {
          coord = getCityCoords(
            item.cep.replace(/\D/g, ""),
            true,
            dynamicCoords,
          );
        }
        if (!coord && item.city) {
          coord = getCityCoords(item.city, false, dynamicCoords);
        }
        if (coord) {
          data.push({
            id: `${type === "request" ? "req" : "don"}-${item.id}`,
            type,
            item,
            position: getOffsetCoord(coord),
          });
        }
      });
    };

    if (activeTab === "all" || activeTab === "requests") {
      processItems(requests, "request");
    }

    if (activeTab === "all" || activeTab === "donations") {
      processItems(donations, "donation");
    }

    return data;
  }, [requests, donations, dynamicCoords, activeTab]);

  return (
    <div className="flex-1 flex flex-col space-y-4 h-full pb-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-6 bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm">
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
          Mapa de Apoio
        </h1>
        <div className="flex flex-wrap gap-2 sm:gap-3">
          <button
            onClick={() => setActiveTab("all")}
            className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === "all" ? "bg-slate-800 text-white shadow-lg" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
          >
            Todos
          </button>
          <button
            onClick={() => setActiveTab("requests")}
            className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === "requests" ? "bg-red-600 text-white shadow-lg shadow-red-500/20" : "bg-red-50 text-red-600 hover:bg-red-100"}`}
          >
            Solicitações
          </button>
          <button
            onClick={() => setActiveTab("donations")}
            className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === "donations" ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" : "bg-blue-50 text-blue-600 hover:bg-blue-100"}`}
          >
            Doações
          </button>
        </div>
      </div>

      <div className="flex-1 bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden relative min-h-[400px] h-[500px] md:h-auto">
        {isLoading && (
          <div className="absolute inset-0 z-[1000] bg-white/80 flex items-center justify-center">
            <Loader2 className="animate-spin text-blue-600 w-12 h-12" />
          </div>
        )}
        <MapContainer
          center={mapCenter}
          zoom={10}
          style={{
            height: "100%",
            width: "100%",
            minHeight: "400px",
            zIndex: 0,
          }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {mapData.map((data) => (
            <Marker
              key={data.id}
              position={data.position}
              icon={data.type === "request" ? solicitationIcon : donationIcon}
            >
              <Tooltip
                className="rounded-2xl border-0 shadow-lg p-3 bg-white w-64"
                direction="top"
                offset={[0, -20]}
              >
                <div className="font-sans">
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${data.type === "request" ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"}`}
                  >
                    {data.type === "request" ? "Solicitação" : "Doação"}
                  </span>
                  <h3 className="font-bold text-slate-900 mt-2">
                    {data.item.category || data.item.description.slice(0, 20)}
                  </h3>
                  <p className="text-slate-700 text-sm mt-1">
                    {data.item.description}
                  </p>
                  <p className="text-slate-500 text-sm mt-1">
                    📦 {data.item.quantity}
                  </p>
                  <p className="text-slate-500 text-sm">
                    📍 {data.item.city}
                    {data.item.cep ? ` - ${data.item.cep}` : ""}
                  </p>
                </div>
              </Tooltip>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
