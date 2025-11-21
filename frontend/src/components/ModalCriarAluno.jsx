import React, { useState } from 'react';
import BotaoVerde from './BotaoVerde';

const ModalCriarAluno = ({ isOpen, onClose, onConfirm }) => {
    const [nome, setNome] = useState('');
    const [idade, setIdade] = useState('');
    const [observacoes, setObservacoes] = useState('');

    if (!isOpen) return null;

    const handleSubmit = () => {
        if (!nome.trim()) {
            alert("O nome do aluno é obrigatório.");
            return;
        }
        
        onConfirm({ 
            nome, 
            idade: idade ? parseInt(idade) : null, 
            observacoes 
        });
        
        setNome('');
        setIdade('');
        setObservacoes('');
        onClose();
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h3>Cadastrar Novo Aluno</h3>
                
                <div style={{ textAlign: 'left', marginBottom: '10px' }}>
                    <label style={{ display: 'block', marginBottom: '5px' }}>Nome:</label>
                    <input 
                        type="text" 
                        className="modal-input" 
                        value={nome} 
                        onChange={(e) => setNome(e.target.value)}
                        placeholder="Ex: João Silva"
                    />
                </div>

                <div style={{ textAlign: 'left', marginBottom: '10px' }}>
                    <label style={{ display: 'block', marginBottom: '5px' }}>Idade:</label>
                    <input 
                        type="number" 
                        className="modal-input" 
                        value={idade} 
                        onChange={(e) => setIdade(e.target.value)}
                        placeholder="Ex: 12"
                    />
                </div>

                <div style={{ textAlign: 'left', marginBottom: '20px' }}>
                    <label style={{ display: 'block', marginBottom: '5px' }}>Observações:</label>
                    <textarea 
                        className="modal-input" 
                        rows={3}
                        value={observacoes} 
                        onChange={(e) => setObservacoes(e.target.value)}
                        placeholder="Ex: Dificuldade em matemática..."
                        style={{ resize: 'none' }}
                    />
                </div>

                <div className="modal-actions">
                    <button className="modal-cancel-btn" onClick={onClose}>
                        Cancelar
                    </button>
                    <BotaoVerde onClick={handleSubmit} style={{ flex: 1 }}>
                        Confirmar
                    </BotaoVerde>
                </div>
            </div>
        </div>
    );
};

export default ModalCriarAluno;