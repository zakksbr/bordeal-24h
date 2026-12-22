"use client";

import React, { useActionState, useState } from "react";
import { enregistrerProfil, supprimerMonCompte, type ProfilState } from "@/app/actions/profil";

type Props = {
  initial: { nom: string; prenom: string; email: string; telephone: string };
};

const ProfilForm = ({ initial }: Props) => {
  const [isEditing, setIsEditing] = useState(false);
  const [userInfo, setUserInfo] = useState(initial);
  const [state, formAction, isSaving] = useActionState(
    async (prev: ProfilState, formData: FormData) => {
      const res = await enregistrerProfil(prev, formData);
      if (res?.ok) setIsEditing(false);
      return res;
    },
    undefined,
  );

  const handleEditToggle = () => setIsEditing(!isEditing);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUserInfo({ ...userInfo, [name]: value });
  };

  // fonction pour gérer la suppression du compte
  const handleDeleteAccount = async () => {
    // demande de confirmation avant action irréversible
    const confirmDelete = window.confirm("Êtes-vous sûr de vouloir supprimer définitivement votre compte Bordeal ? Cette action est irréversible.");
    if (confirmDelete) {
      await supprimerMonCompte();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      
      {/* CONTENU PRINCIPAL : La page de profil */}
      <main className="max-w-4xl mx-auto p-6">
        <h1 className="text-3xl text-[#2ca2d4] font-bold mb-6">Profil</h1>
        
        {/* Cadre d'informations (Thème clair : fond blanc, texte sombre) */}
        <div className="border-2 border-[#2ca2d4] rounded-2xl p-8 bg-white shadow-sm relative">
          
          <div className="flex justify-between items-start mb-8">
            <h2 className="text-2xl text-[#2ca2d4] font-semibold">Vos Informations:</h2>
            <button 
              type="button"
              onClick={handleEditToggle}
              className="flex items-center gap-2 text-[#2ca2d4] hover:text-blue-700 transition-colors"
            >
              <span>✏️</span> Modifier
            </button>
          </div>

          <form action={formAction}>
          {/* Les champs de texte réintégrés */}
          <div className="flex flex-col gap-6 mb-12">
            
            {/* Ligne Nom */}
            <div className="flex items-center gap-4">
              <span className="text-[#2ca2d4] w-40 font-medium">Nom:</span>
              {isEditing ? (
                <input type="text" name="nom" value={userInfo.nom} onChange={handleChange}
                  className="bg-gray-50 border-b-2 border-[#2ca2d4] text-gray-800 outline-none focus:border-blue-600 px-2 py-1 w-64 transition-colors" />
              ) : (
                <span className="text-gray-800 text-lg">{userInfo.nom}</span>
              )}
            </div>

            {/* Ligne Prénom */}
            <div className="flex items-center gap-4">
              <span className="text-[#2ca2d4] w-40 font-medium">Prénom:</span>
              {isEditing ? (
                <input type="text" name="prenom" value={userInfo.prenom} onChange={handleChange}
                  className="bg-gray-50 border-b-2 border-[#2ca2d4] text-gray-800 outline-none focus:border-blue-600 px-2 py-1 w-64 transition-colors" />
              ) : (
                <span className="text-gray-800 text-lg">{userInfo.prenom}</span>
              )}
            </div>

            {/* Ligne Email */}
            <div className="flex items-center gap-4">
              <span className="text-[#2ca2d4] w-40 font-medium">Adresse E-Mail:</span>
              {isEditing ? (
                <input type="email" name="email" value={userInfo.email} onChange={handleChange}
                  className="bg-gray-50 border-b-2 border-[#2ca2d4] text-gray-800 outline-none focus:border-blue-600 px-2 py-1 w-64 transition-colors" />
              ) : (
                <span className="text-gray-800 text-lg">{userInfo.email}</span>
              )}
            </div>
            
            {/* Ligne Numéro de téléphone (Corrigée) */}
            <div className="flex items-center gap-4">
              <span className="text-[#2ca2d4] w-40 font-medium">Numéro de téléphone:</span>
              {isEditing ? (
                <input type="tel" name="telephone" value={userInfo.telephone} onChange={handleChange}
                  className="bg-gray-50 border-b-2 border-[#2ca2d4] text-gray-800 outline-none focus:border-blue-600 px-2 py-1 w-64 transition-colors" />
              ) : (
                <span className="text-gray-800 text-lg">{userInfo.telephone}</span>
              )}
            </div>
            
          </div> {/* Fin correcte du bloc des champs de texte */}

          {/* Pied de page : Boutons d'action */}
          <div className="flex justify-between items-center mt-12 pt-6 border-t border-gray-100">
            
            {/* Bouton de suppression de compte */}
            <button 
              type="button"
              onClick={handleDeleteAccount}
              className="px-4 py-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl font-medium transition-all"
            >
              Supprimer mon compte
            </button>
            
            {/* Bouton de sauvegarde repensé */}
            <button 
              type="submit"
              disabled={!isEditing || isSaving}
              className={`px-6 py-2 border-2 rounded-xl font-semibold transition-all
                ${isEditing 
                  ? "border-[#2ca2d4] bg-[#2ca2d4] text-white hover:bg-blue-600 cursor-pointer shadow-md" 
                  : "border-gray-300 text-gray-400 bg-gray-50 cursor-not-allowed"
                }`}
            >
              {isSaving ? "Sauvegarde..." : "Sauvegarder"}
            </button>

          </div>
          {state?.error && <p className="mt-4 text-red-500">{state.error}</p>}
          {state?.ok && !isEditing && <p className="mt-4 text-green-600">Profil mis à jour.</p>}
          </form>
        </div>
      </main>
    </div>
  );
};

export default ProfilForm;