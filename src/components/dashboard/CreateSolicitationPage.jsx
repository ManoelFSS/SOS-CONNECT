import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { X } from "lucide-react";
import api from "../../services/api";

export default function CreateSolicitationPage() {
  const [formData, setFormData] = useState({
    category: "food",
    description: "",
    quantity: "",
    urgency: "medium",
    city: "",
    cep: "",
  });
  const [cepError, setCepError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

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
    const donation = location.state?.donation;
    if (donation) {
      setFormData({
        category: donation.category,
        description: `Solicitação por lar: ${donation.description}`,
        quantity: donation.quantity,
        urgency: "medium",
        city: donation.city,
        cep: "",
      });
    }
  }, [location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    if (!validateCEP(formData.cep)) {
      return;
    }

    try {
      await api.post("/pedidos", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      navigate("/requests");
    } catch (error) {
      console.error("Failed to create request", error.response?.data || error);
      alert(
        `Erro ao criar solicitação: ${error.response?.data?.message || "Erro inesperado"}`,
      );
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
          Nova Solicitação
        </h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <select
            className="w-full p-3 bg-slate-50 rounded-2xl border border-slate-200 font-bold text-sm"
            onChange={(e) =>
              setFormData({ ...formData, category: e.target.value })
            }
            value={formData.category}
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
            className="w-full p-3 bg-slate-50 rounded-2xl border border-slate-200 text-sm"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
          />
          <input
            type="text"
            placeholder="Quantidade"
            required
            maxLength={100}
            className="w-full p-3 bg-slate-50 rounded-2xl border border-slate-200 text-sm"
            value={formData.quantity}
            onChange={(e) =>
              setFormData({ ...formData, quantity: e.target.value })
            }
          />
          <select
            className="w-full p-3 bg-slate-50 rounded-2xl border border-slate-200 font-bold text-sm"
            onChange={(e) =>
              setFormData({ ...formData, urgency: e.target.value })
            }
            value={formData.urgency}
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
            className="w-full p-3 bg-slate-50 rounded-2xl border border-slate-200 text-sm"
            value={formData.city}
            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
          />
          <div className="space-y-1">
            <input
              type="text"
              placeholder="CEP"
              required
              maxLength={8}
              className={`w-full p-3 bg-slate-50 rounded-2xl border ${cepError ? "border-red-500" : "border-slate-200"} text-sm focus:outline-none focus:ring-2 ${cepError ? "focus:ring-red-500/20" : "focus:ring-blue-500/20"}`}
              value={formData.cep}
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
            Enviar Pedido
          </button>
        </form>
      </div>
    </div>
  );
}
