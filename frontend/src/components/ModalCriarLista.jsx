import React, { useState } from 'react';
import BotaoVerde from './BotaoVerde';

const ModalCriarLista = ({ isOpen, onClose, onConfirm }) => {
  const [nomeLista, setNomeLista] = useState('');

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (nomeLista.trim()) {
      onConfirm(nomeLista);
      setNomeLista('');
    } else {
      alert("Digite um nome para a lista.");
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>Nova Lista de Atividades</h3>
        <input 
          type="text" 
          placeholder="Nome da lista (Ex: Animais)" 
          value={nomeLista}
          onChange={(e) => setNomeLista(e.target.value)}
          className="modal-input"
        />
        <div className="modal-actions">
          <BotaoVerde onClick={handleSubmit}>Criar</BotaoVerde>
          <button onClick={onClose} className="modal-cancel-btn">Cancelar</button>
        </div>
      </div>
    </div>
  );
};

export default ModalCriarLista;