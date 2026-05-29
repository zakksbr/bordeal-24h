"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image"; // on importera l'image après

const Page = () => {
  const [isEditing, setIsEditing] = useState(false);
  // Ajout du champ telephone dans l'état initial
  const [userInfo, setUserInfo] = useState({ nom: "", prenom: "", email: "", telephone: "" });
  const [isLoading, setIsLoading] = useState(true);

  // récupération des données
  useEffect(() => {
    fetch('/api/users/me')
      .then((response) => response.json())
      .then((data) => {
        setUserInfo({
          nom: data.nom,
          prenom: data.prenom,
          email: data.email,
          telephone: data.telephone || "" // Ajout du téléphone, avec une chaîne vide par défaut si la BDD n'en a pas
        });
        setIsLoading(false);
      })
      .catch((error) => {
        console.error("Erreur API :", error);
        // données fictives si l'API n'est pas encore branchée
        setUserInfo({ nom: "Journet", prenom: "Nicholas", email: "journet@labri.fr", telephone: "06 12 34 56 78" });
        setIsLoading(false);
      });
  }, []);

  const handleEditToggle = () => setIsEditing(!isEditing);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUserInfo({ ...userInfo, [name]: value });
  };

  const handleSave = () => {
    console.log("Sauvegarde des nouvelles données...", userInfo);
    // Logique fetch PUT ici plus tard
    setIsEditing(false);
  };

  // fonction pour gérer la suppression du compte
  const handleDeleteAccount = () => {
    // demande de confirmation avant action irréversible
    const confirmDelete = window.confirm("Êtes-vous sûr de vouloir supprimer définitivement votre compte Bordeal ? Cette action est irréversible.");
    if (confirmDelete) {
      console.log("Lancement de la procédure de suppression du compte...");
      // c'est ici qu'on fera le fetch avec la méthode DELETE vers l'API
    }
  };

  if (isLoading) return <div className="text-center mt-20 text-[#2ca2d4]">Chargement du profil...</div>;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      
      {/* Barre de navigation supérieure */}
      <header className="flex items-center justify-between p-4 border-b-2 border-[#2ca2d4] bg-white mb-8 shadow-sm">
        
        {/* Logo Bordeal */}
        <div className="flex items-center">
            <Image 
              src="/bordealLogo.png" 
              alt="Logo Bordeal" 
              width={50} 
              height={50} 
              priority 
              className="rounded-full"
            />
        </div>
        
        {/* Barre de recherche */}
        <div className="flex-1 mx-8 hidden md:block">
            <div className="h-10 w-full max-w-xl border-2 border-[#2ca2d4] rounded-lg bg-gray-50 flex items-center px-4 text-gray-400">
                Espace pour le futur composant de recherche...
            </div>
        </div>

        {/* Messages et Avatar */}
        <div className="flex items-center gap-6 text-[#2ca2d4] font-semibold">
            <div className="flex items-center gap-2 cursor-pointer hover:text-blue-600 transition-colors">
                <span className="text-2xl font-light">+</span>
                <span>Messages</span>
            </div>
            {/* Cercle vide pour la photo de profil */}
            <div className="w-10 h-10 border-2 border-[#2ca2d4] rounded-full bg-gray-100"></div>
        </div>
      </header>

      {/* CONTENU PRINCIPAL : La page de profil */}
      <main className="max-w-4xl mx-auto p-6">
        <h1 className="text-3xl text-[#2ca2d4] font-bold mb-6">Profil</h1>
        
        {/* Cadre d'informations (Thème clair : fond blanc, texte sombre) */}
        <div className="border-2 border-[#2ca2d4] rounded-2xl p-8 bg-white shadow-sm relative">
          
          <div className="flex justify-between items-start mb-8">
            <h2 className="text-2xl text-[#2ca2d4] font-semibold">Vos Informations:</h2>
            <button 
              onClick={handleEditToggle}
              className="flex items-center gap-2 text-[#2ca2d4] hover:text-blue-700 transition-colors"
            >
              <span>✏️</span> Modifier
            </button>
          </div>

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
              onClick={handleDeleteAccount}
              className="px-4 py-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl font-medium transition-all"
            >
              Supprimer mon compte
            </button>
            
            {/* Bouton de sauvegarde repensé */}
            <button 
              onClick={handleSave}
              disabled={!isEditing}
              className={`px-6 py-2 border-2 rounded-xl font-semibold transition-all
                ${isEditing 
                  ? "border-[#2ca2d4] bg-[#2ca2d4] text-white hover:bg-blue-600 cursor-pointer shadow-md" 
                  : "border-gray-300 text-gray-400 bg-gray-50 cursor-not-allowed"
                }`}
            >
              Sauvegarder
            </button>

          </div>
        </div>
      </main>
    </div>
  );
};

export default Page;