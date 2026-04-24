import { useNavigate, NavLink } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useEffect, useState, useMemo } from "react";
import api from "../../services/api";
import { Loader2 } from "lucide-react";

export default function DashboardPage() {
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get("/donations").catch(() => ({ data: { donations: [] } })),
      api.get("/pedidos").catch(() => ({ data: { requests: [] } })),
    ]).then(([donRes, reqRes]) => {
      setDonations(donRes.data?.donations || donRes.data || []);
      setRequests(
        reqRes.data?.requests || reqRes.data?.pedidos || reqRes.data || [],
      );
      setIsLoading(false);
    });
  }, []);

  const chartData = useMemo(() => {
    const categories = new Set();
    donations.forEach((d) => categories.add(d.category || "Outros"));
    requests.forEach((r) => categories.add(r.category || "Outros"));

    return Array.from(categories).map((cat) => ({
      name: cat,
      doacoes: donations.filter((d) => (d.category || "Outros") === cat).length,
      solicitacoes: requests.filter((r) => (r.category || "Outros") === cat)
        .length,
    }));
  }, [donations, requests]);

  return (
    <div className="flex-1 space-y-6 overflow-y-auto h-full pr-2 pb-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-6 bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            Painel de Controle
          </h1>
          <p className="text-slate-500 text-sm font-medium">
            Gerencie suas doações e solicitações atuais.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => navigate("/donations/create")}
            className="w-full sm:w-auto bg-white border border-slate-200 text-slate-700 font-bold py-3 px-6 rounded-xl text-sm hover:border-slate-300 hover:bg-slate-50 transition-all active:scale-[0.98]"
          >
            Nova Doação
          </button>
          <button
            onClick={() => navigate("/requests/create")}
            className="w-full sm:w-auto bg-blue-600 text-white font-bold py-3 px-6 rounded-xl text-sm hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98]"
          >
            Pedir Ajuda
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      ) : (
        <>
          {/* Bento Grid */}
          <div className="grid grid-cols-12 gap-4 md:gap-6">
            <div className="col-span-12 md:col-span-4 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col justify-center">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                Doações Realizadas
              </h3>
              <p className="text-4xl sm:text-5xl font-black text-slate-900 mt-2">
                {donations.length}
              </p>
              <p className="text-sm text-green-600 mt-2 font-bold">
                {donations.filter((d) => d.status === "available").length}{" "}
                ativas agora
              </p>
            </div>
            <div className="col-span-12 md:col-span-4 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col justify-center">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                Solicitações Ativas
              </h3>
              <p className="text-4xl sm:text-5xl font-black text-slate-900 mt-2">
                {requests.length}
              </p>
              <p className="text-sm text-red-500 mt-2 font-bold">
                {requests.filter((r) => r.status !== "completed").length}{" "}
                aguardando
              </p>
            </div>
            <div className="col-span-12 md:col-span-4 bg-blue-700 rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-blue-500/20 flex flex-col justify-center items-start">
              <h2 className="text-xl sm:text-2xl font-bold mb-2 tracking-tight">
                Suporte Urgente?
              </h2>
              <p className="text-blue-100 text-sm mb-4 font-medium italic">
                Abrir chamado de emergência via central.
              </p>
              <button
                onClick={() => navigate("/requests/create")}
                className="w-full sm:w-auto bg-white text-blue-700 font-bold py-2.5 px-6 rounded-xl text-sm hover:bg-blue-50 transition-all active:scale-95"
              >
                Solicitar Agora
              </button>
            </div>

            {/* Chart Section */}
            <div className="col-span-12 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
              <h3 className="text-lg font-bold text-slate-800 mb-6 uppercase tracking-tight">
                Atividade por Categoria
              </h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 12, fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 12, fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: "#f8fafc" }}
                      contentStyle={{
                        borderRadius: "16px",
                        border: "none",
                        boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                      }}
                    />
                    <Legend
                      iconType="circle"
                      wrapperStyle={{
                        fontSize: 12,
                        fontWeight: 600,
                        paddingTop: 20,
                      }}
                    />
                    <Bar
                      dataKey="doacoes"
                      name="Doações"
                      fill="#2563eb"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={40}
                    />
                    <Bar
                      dataKey="solicitacoes"
                      name="Solicitações"
                      fill="#ef4444"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={40}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
