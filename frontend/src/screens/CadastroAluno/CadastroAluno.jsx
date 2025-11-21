import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AlunoList from '../../components/AlunoList'; 
import ListaAtividadeList from '../../components/ListaAtividadeList'; 
import TituloGrande from '../../components/TituloGrande.jsx';
import BotaoVerde from '../../components/BotaoVerde.jsx';
import ModalCriarAluno from '../../components/ModalCriarAluno.jsx'; 
import api from '../../api.js'; 
import './CadastroAluno.css'; 

const CadastroAluno = () => {
    const [alunoSelecionado, setAlunoSelecionado] = useState(null); 
    const [refreshAlunoKey, setRefreshAlunoKey] = useState(0); 
    const [refreshListaKey, setRefreshListaKey] = useState(0); 
    const [isModalOpen, setIsModalOpen] = useState(false); 

    const handleDropLista = async (alunoId, listaId) => {
        if (!alunoSelecionado || alunoSelecionado.id !== alunoId) return;

        const listasAtuais = alunoSelecionado.listas || [];
        const jaExiste = listasAtuais.some(l => l.id === listaId);

        if (jaExiste) {
            alert("Esta lista já está associada a este aluno.");
            return;
        }
        
        const dadosParaEnvio = {
            lista_id: listaId,
        };

        try {
            await api.post(`/alunos/${alunoId}/listas`, dadosParaEnvio);
            
            const response = await api.get(`/alunos/${alunoId}`);
            
            setAlunoSelecionado(response.data);
            alert(`Lista adicionada ao aluno "${alunoSelecionado.nome}"!`);
            
            setRefreshAlunoKey(prev => prev + 1);

        } catch (error) {
            console.error('Erro ao adicionar lista ao aluno:', error.response ? error.response.data : error.message);
            alert('Erro ao atualizar o aluno. Verifique o console.');
        }
    };
    
    const handleOpenModal = () => {
        setIsModalOpen(true);
    };

    const handleConfirmCreateAluno = async (dadosAluno) => {
        const dadosParaEnvio = {
            nome: dadosAluno.nome,
            idade: dadosAluno.idade, 
            observacoes: dadosAluno.observacoes,
            listas: [],
            usuarios: [1], 
        };

        try {
            await api.post('/alunos/', dadosParaEnvio);
            alert(`Aluno "${dadosAluno.nome}" criado com sucesso!`);
            setRefreshAlunoKey(prev => prev + 1); 
            setIsModalOpen(false); 
            
        } catch (error) {
            console.error('Erro ao criar aluno:', error.response ? error.response.data : error.message);
            alert('Erro ao criar o aluno. Verifique o console.');
        }
    };

    return (
        <main style={{ padding: '2rem' }}>
            <TituloGrande>ALUNOS & LISTAS</TituloGrande>
        
            <div className="cadastro-container">
          
                <div className="col box-bege">
                    <div className="lista-box">
                        <ListaAtividadeList 
                            refreshKey={refreshListaKey} 
                            onDragStart={(listaId) => listaId}
                        /> 
                    </div>
                </div>

                <div className="col col-lista-detalhes-wrap">
                    <AlunoList 
                        refreshKey={refreshAlunoKey} 
                        onSelectAluno={setAlunoSelecionado}
                        onDropLista={handleDropLista} 
                        alunoSelecionado={alunoSelecionado}
                    />
                    
                    <div className="botoes-edicao" style={{ marginTop: '10px', flexShrink: 0 }}>
                        <BotaoVerde 
                            className="botao-base" 
                            onClick={handleOpenModal}
                            style={{ backgroundColor: '#007bff' }}
                        >
                            Cadastrar Novo Aluno
                        </BotaoVerde>
                    </div>
                </div>
                
                <div className="col box-bege descricao-col">
                    <h3 style={{ flexShrink: 0 }}>
                        {alunoSelecionado ? `Detalhes/Edição do Aluno: ${alunoSelecionado.nome}` : 'Detalhes do Aluno'}
                    </h3>
                    <p style={{marginTop: '20px'}}>
                        <strong>ID:</strong> {alunoSelecionado?.id}<br/>
                        <strong>Idade:</strong> {alunoSelecionado?.idade || 'N/A'}<br/>
                        <strong>Observações:</strong> {alunoSelecionado?.observacoes || 'Nenhuma'}
                    </p>
                    
                    <h4>Listas Associadas:</h4>
                    {alunoSelecionado && alunoSelecionado.listas && alunoSelecionado.listas.length > 0 ? (
                        <ul style={{ maxHeight: 'calc(100% - 200px)', overflowY: 'auto' }}>
                            {alunoSelecionado.listas.map(lista => (
                                <li key={lista.id} style={{ padding: '5px 0', borderBottom: '1px dotted #ccc' }}>{lista.nome}</li>
                            ))}
                        </ul>
                    ) : (
                        <p>Nenhuma lista associada.</p>
                    )}
                </div>
            </div>

            {/* Componente do Modal */}
            <ModalCriarAluno 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                onConfirm={handleConfirmCreateAluno} 
            />

            <div style={{ marginTop: '2rem' }}>
                <Link to="/dashboard">
                    <button>Voltar</button>
                </Link>
            </div>
        </main>
    );
};

export default CadastroAluno;