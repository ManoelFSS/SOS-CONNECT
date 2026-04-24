import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { X } from "lucide-react";
import api from "../../services/api";

export default function EditSolicitationPage() {
  const { id } = useParams();
  const [formData, setFormData] = useState({
    category: "food",
    description: "",
    quantity: "",
    urgency: "medium",
    city: "",
    status: "open",
    cep: "",
  });
  const [cepError, setCepError] = useState("");
  const navigate = useNavigate();

  const formatCEP = (value) => {
    return value.replace(/\D/g, "").slice(0, 8);
  };

  const validateCEP = (value) => {
    const cepRegex = /^\d{8}$/;
    if (!cepRegex.test(value)) {
      setCepError("CEP inválido. Deve ter 8 dígitos (apenas números)");
      return false;
    }
    setCepError("");
    return true;
  };

  useEffect(() => {
    api
      .get(`/pedidos/${id}`)
      .then((res) => {
        // Backend returns either 'request' or 'pedido', adapting to both just in case
        const r = res.data.request || res.data.pedido || res.data;
        setFormData({
          category: r.category || "food",
          description: r.description || "",
          quantity: r.quantity || "",
          urgency: r.urgency || "medium",
          city: r.city || "",
          status: r.status || "open",
          cep: r.cep || "",
        });
      })
      .catch((error) => {
        console.error("Failed to load request:", error);
        alert("Erro ao carregar a solicitação.");
      });
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Sua sessão expirou. Por favor, faça login novamente.");
      navigate("/login");
      return;
    }

    if (!validateCEP(formData.cep)) {
      return;
    }

    try {
      const safePayload = { ...formData };
      await api.put(`/pedidos/${id}`, safePayload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      navigate("/requests");
    } catch (error) {
      console.error("Failed to update request", error.response?.data || error);
      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.message ||
        "Erro inesperado";
      alert(`Erro ao atualizar solicitação: ${errorMessage}`);
    }
  };

  return (
    <div className="flex justify-center p-6 bg-slate-50 min-h-screen">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm w-full max-w-lg relative">
        <button
          onClick={() => navigate("/requests")}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-400 hover:text-slate-600"
        >
          <X size={20} />
        </button>
        <h2 className="text-xl font-black text-slate-800 mb-4">
          Editar Solicitação
        </h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <select
            className="w-full p-3 bg-slate-50 rounded-2xl border border-slate-200 font-bold text-sm"
            value={formData.status}
            onChange={(e) =>
              setFormData({ ...formData, status: e.target.value })
            }
          >
            <option value="open">Aberto</option>
            <option value="matched">Em Andamento</option>
            <option value="completed">Concluída</option>
            <option value="cancelled">Cancelada</option>
          </select>
          <select
            className="w-full p-3 bg-slate-50 rounded-2xl border border-slate-200 font-bold text-sm"
            value={formData.category}
            onChange={(e) =>
              setFormData({ ...formData, category: e.target.value })
            }
          >
            <option value="food">Comida</option>
            <option value="medicine">Medicina</option>
            <option value="clothes">Roupas</option>
            <option value="water">Água</option>
            <option value="supplies">Insumos</option>
            <option value="other">Outro</option>
          </select>
          <input
            type="text"
            placeholder="Descrição"
            required
            maxLength={450}
            value={formData.description}
            className="w-full p-3 bg-slate-50 rounded-2xl border border-slate-200 text-sm"
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
          />
          <input
            type="text"
            placeholder="Quantidade"
            required
            maxLength={100}
            value={formData.quantity}
            className="w-full p-3 bg-slate-50 rounded-2xl border border-slate-200 text-sm"
            onChange={(e) =>
              setFormData({ ...formData, quantity: e.target.value })
            }
          />
          <select
            className="w-full p-3 bg-slate-50 rounded-2xl border border-slate-200 font-bold text-sm"
            value={formData.urgency}
            onChange={(e) =>
              setFormData({ ...formData, urgency: e.target.value })
            }
          >
            <option value="low">Baixa Urgência</option>
            <option value="medium">Média Urgência</option>
            <option value="high">Alta Urgência</option>
            <option value="critical">Urgência Crítica</option>
          </select>
          <input
            type="text"
            placeholder="Cidade"
            required
            maxLength={100}
            value={formData.city}
            className="w-full p-3 bg-slate-50 rounded-2xl border border-slate-200 text-sm"
            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
          />
          <div className="space-y-1">
            <input
              type="text"
              placeholder="CEP"
              required
              maxLength={8}
              value={formData.cep}
              className={`w-full p-3 bg-slate-50 rounded-2xl border ${cepError ? "border-red-500" : "border-slate-200"} text-sm focus:outline-none focus:ring-2 ${cepError ? "focus:ring-red-500/20" : "focus:ring-blue-500/20"}`}
              onChange={(e) => {
                const formatted = formatCEP(e.target.value);
                setFormData({ ...formData, cep: formatted });
                if (formatted.length === 8) {
                  validateCEP(formatted);
                } else {
                  setCepError("");
                }
              }}
              onBlur={(e) => validateCEP(e.target.value)}
            />
            {cepError && (
              <span className="text-[10px] text-red-500 font-bold ml-2">
                {cepError}
              </span>
            )}
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white font-bold py-3 rounded-2xl hover:bg-blue-700 transition-colors text-sm"
          >
            Salvar Alterações
          </button>
        </form>
      </div>
    </div>
  );
}
