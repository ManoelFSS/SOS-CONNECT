import { NavLink, useNavigate } from "react-router-dom";
import { Edit2, Trash2, Loader2 } from "lucide-react";
import api from "../../services/api";
import { useEffect, useState, useMemo } from "react";
import ConfirmationModal from "../ui/ConfirmationModal";

export default function DonationsPage() {
  const [donations, setDonations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [donationToDelete, setDonationToDelete] = useState(null);
  const navigate = useNavigate();

  const openDeleteModal = (id) => {
    setDonationToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const deleteDonation = async () => {
    if (donationToDelete === null) return;

    const token = localStorage.getItem("token");
    try {
      await api.delete(`/donations/${donationToDelete}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDonations((prev) => prev.filter((d) => d.id !== donationToDelete));
    } catch (error) {
      console.error(error);
      alert("Erro ao deletar doação.");
    } finally {
      setDonationToDelete(null);
    }
  };

  const toggleStatus = async (donation) => {
    const newStatus =
      donation.status === "available" ? "unavailable" : "available";
    await updateDonationStatus(donation.id, newStatus);
  };

  const handleSolicitarDonation = (donation) => {
    navigate("/requests/create", { state: { donation } });
  };

  const updateDonationStatus = async (id, status) => {
    const token = localStorage.getItem("token");
    try {
      await api.put(
        `/donations/${id}`,
        { status },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setDonations((prev) =>
        prev.map((d) => (d.id === id ? { ...d, status } : d)),
      );
    } catch (error) {
      console.error(error);
      alert("Erro ao atualizar status da doação.");
    }
  };

  useEffect(() => {
    setIsLoading(true);
    const token = localStorage.getItem("token");
    api
      .get("/donations/my-donations", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setDonations(res.data.donations);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  const filteredDonations = useMemo(() => {
    return donations.filter(
      (d) =>
        (categoryFilter === "all" || d.category === categoryFilter) &&
        (statusFilter === "all" || d.status === statusFilter),
    );
  }, [donations, categoryFilter, statusFilter]);

  return (
    <>
      <div className="flex-1 space-y-6 overflow-y-auto h-full pr-2 pb-6">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-6 bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm">
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            Doações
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
              <option value="available">Disponível</option>
              <option value="unavailable">Indisponível</option>
            </select>
            <button
              onClick={() => navigate("/donations/create")}
              className="w-full sm:w-auto bg-blue-600 text-white font-bold py-2.5 px-6 rounded-xl text-sm hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98]"
            >
              Nova Doação
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {isLoading ? (
            <div className="col-span-full flex justify-center items-center h-64">
              <Loader2 className="animate-spin text-blue-600 w-12 h-12" />
            </div>
          ) : filteredDonations.length === 0 ? (
            <div className="col-span-full flex justify-center py-20">
              <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm text-slate-500 font-bold text-sm">
                Ainda não há doações disponíveis.
              </div>
            </div>
          ) : (
            filteredDonations.map((d) => (
              <div
                key={d.id}
                className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow group"
              >
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold text-blue-600 uppercase bg-blue-50 px-3 py-1 rounded-full">
                    {d.category}
                  </span>
                  <button
                    onClick={() => toggleStatus(d)}
                    className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase transition-colors ${d.status === "available" ? "bg-green-100 text-green-700 hover:bg-green-200" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
                  >
                    {d.status === "available" ? "Disponível" : "Indisponível"}
                  </button>
                </div>
                {d.photo_url && (
                  <img
                    src={
                      d.photo_url.startsWith("http")
                        ? d.photo_url
                        : d.photo_url.startsWith("data:")
                          ? d.photo_url
                          : `data:image/jpeg;base64,${d.photo_url}`
                    }
                    alt={d.description}
                    className="w-full h-40 object-contain rounded-2xl mt-4 bg-slate-50"
                    referrerPolicy="no-referrer"
                  />
                )}
                <h3 className="font-bold text-slate-800 mt-4 text-lg">
                  {d.description}
                </h3>
                <div className="flex items-center gap-2 text-sm text-slate-500 mt-2">
                  <span>📦 {d.quantity}</span>
                  <span>•</span>
                  <span>📍 {d.city}</span>
                </div>
                <div className="mt-6 flex gap-2 pt-4 border-t border-slate-100">
                  <button
                    onClick={() => navigate(`/donations/edit/${d.id}`)}
                    className="flex items-center justify-center p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    onClick={() => openDeleteModal(d.id)}
                    className="flex items-center justify-center p-2 rounded-xl bg-slate-50 hover:bg-red-50 text-slate-600 hover:text-red-600 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                  {d.status === "available" && (
                    <button
                      onClick={() => handleSolicitarDonation(d)}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-xl text-xs transition-colors"
                    >
                      Solicitar
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={deleteDonation}
        title="Confirmar Exclusão"
        message="Tem certeza que deseja deletar esta doação? Esta ação não pode ser desfeita."
      />
    </>
  );
}
