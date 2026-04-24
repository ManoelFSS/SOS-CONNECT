import { NavLink, useNavigate } from "react-router-dom";
import { Edit2, Trash2, Loader2 } from "lucide-react";
import api from "../../services/api";
import { useEffect, useState, useMemo } from "react";
import ConfirmationModal from "../ui/ConfirmationModal";

export default function RequestsPage() {
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [requestToDelete, setRequestToDelete] = useState(null);
  const navigate = useNavigate();

  const openDeleteModal = (id) => {
    setRequestToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const deleteRequest = async () => {
    if (requestToDelete === null) return;

    const token = localStorage.getItem("token");
    try {
      await api.delete(`/pedidos/${requestToDelete}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRequests((prev) => prev.filter((r) => r.id !== requestToDelete));
    } catch (error) {
      console.error(error);
      alert("Erro ao deletar solicitação.");
    } finally {
      setRequestToDelete(null);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    const token = localStorage.getItem("token");
    api
      .get("/pedidos/my-pedidos", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setRequests(res?.data?.requests || res?.data?.pedidos || []);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  const filteredRequests = useMemo(() => {
    return requests.filter(
      (r) =>
        (categoryFilter === "all" || r.category === categoryFilter) &&
        (statusFilter === "all" || r.status === statusFilter),
    );
  }, [requests, categoryFilter, statusFilter]);

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case "critical":
        return "text-red-700 bg-red-100";
      case "high":
        return "text-orange-700 bg-orange-100";
      case "medium":
        return "text-yellow-700 bg-yellow-100";
      default:
        return "text-green-700 bg-green-100";
    }
  };

  return (
    <>
      <div className="flex-1 space-y-6 overflow-y-auto h-full pr-2 pb-6">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-6 bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm">
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            Solicitações de Ajuda
          </h1>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <select
              className="flex-1 sm:flex-none bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">Todas Categorias</option>
              <option value="medicine">Medicina</option>
              <option value="clothes">Roupas</option>
              <option value="food">Comida</option>
            </select>
            <select
              className="flex-1 sm:flex-none bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Todos Status</option>
              <option value="open">Aberto</option>
              <option value="matched">Combinado</option>
              <option value="completed">Atendido</option>
            </select>
            <button
              onClick={() => navigate("/requests/create")}
              className="w-full sm:w-auto bg-blue-600 text-white font-bold py-2.5 px-6 rounded-xl text-sm hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98]"
            >
              Nova Solicitação
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {isLoading ? (
            <div className="col-span-full flex justify-center items-center h-64">
              <Loader2 className="animate-spin text-blue-600 w-12 h-12" />
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="col-span-full flex justify-center py-20">
              <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm text-slate-500 font-bold text-sm">
                Ainda não há solicitações de ajuda disponíveis.
              </div>
            </div>
          ) : (
            filteredRequests.map((r) => (
              <div
                key={r.id}
                className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold text-blue-600 uppercase bg-blue-50 px-3 py-1 rounded-full">
                    {r.category}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase ${getUrgencyColor(r.urgency)}`}
                  >
                    {r.urgency}
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 mt-4 text-lg">
                  {r.description}
                </h3>
                <div className="flex items-center gap-2 text-sm text-slate-500 mt-2">
                  <span>📦 {r.quantity}</span>
                  <span>•</span>
                  <span>📍 {r.city}</span>
                </div>
                <div className="mt-4 flex items-center justify-between pt-4 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                    {r.status}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate(`/requests/edit/${r.id}`)}
                      className="flex items-center justify-center p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => openDeleteModal(r.id)}
                      className="flex items-center justify-center p-2 rounded-xl bg-slate-50 hover:bg-red-50 text-slate-600 hover:text-red-600 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={deleteRequest}
        title="Confirmar Exclusão"
        message="Tem certeza que deseja deletar esta solicitação de ajuda? Esta ação não pode ser desfeita."
      />
    </>
  );
}
