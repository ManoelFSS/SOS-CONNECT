import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { X } from "lucide-react";
import api from "../../services/api";

export default function EditDonationPage() {
  const { id } = useParams();
  const [formData, setFormData] = useState({
    category: "food",
    description: "",
    quantity: "",
    city: "",
    cep: "",
    photo_url: "",
    status: "available",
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
    api.get(`/donations/${id}`).then((res) => {
      const d = res.data.donation || res.data;
      const initialData = {
        category: d.category,
        description: d.description,
        quantity: d.quantity,
        city: d.city,
        cep: d.cep || "",
        photo_url: d.photo_url || "",
        status: d.status || "available",
      };
      setFormData(initialData);
    });
  }, [id]);

  const isPhotoURLEmpty =
    !formData.photo_url || formData.photo_url.trim() === "";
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

    const payload = { ...formData };
    if (!payload.photo_url || payload.photo_url.trim() === "") {
      delete payload.photo_url;
    }

    try {
      await api.put(`/donations/${id}`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      navigate("/donations");
    } catch (error) {
      console.error("Failed to update donation", error.response?.data || error);
      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.message ||
        JSON.stringify(error.response?.data) ||
        "Erro inesperado";
      alert(`Erro ao atualizar doação: ${errorMessage}`);
    }
  };

  return (
    <div className="flex justify-center p-6 bg-slate-50 min-h-screen">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm w-full max-w-lg relative">
        <button
          onClick={() => navigate("/donations")}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-400 hover:text-slate-600"
        >
          <X size={20} />
        </button>
        <h2 className="text-xl font-black text-slate-800 mb-4">
          Editar Doação
        </h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <select
            className="w-full p-3 bg-slate-50 rounded-2xl border border-slate-200 font-bold text-sm"
            value={formData.status}
            onChange={(e) =>
              setFormData({ ...formData, status: e.target.value })
            }
          >
            <option value="available">Disponível</option>
            <option value="unavailable">Indisponível</option>
            <option value="completed">Concluída</option>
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
          <input
            type="text"
            placeholder="URL da Foto (opcional)"
            maxLength={450}
            value={formData.photo_url}
            className="w-full p-3 bg-slate-50 rounded-2xl border border-slate-200 text-sm"
            onChange={(e) =>
              setFormData({ ...formData, photo_url: e.target.value })
            }
          />
          {isPhotoURLEmpty ? (
            <div className="mt-2 w-full h-40 flex items-center justify-center bg-slate-50 border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs font-bold">
              Prévia da imagem aparecerá aqui
            </div>
          ) : (
            <div className="mt-2">
              <label className="text-xs font-bold text-slate-500 mb-1 block">
                Prévia da imagem:
              </label>
              <img
                src={formData.photo_url}
                alt="Prévia"
                className="w-full h-40 object-contain rounded-xl bg-slate-50 border border-slate-200"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
          )}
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
