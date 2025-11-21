// screens/CadastroAluno/CadastroAluno.jsx

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AlunoList from '../../components/AlunoList'; 
import ListaAtividadeList from '../../components/ListaAtividadeList'; 
import TituloGrande from '../../components/TituloGrande.jsx';
import BotaoVerde from '../../components/BotaoVerde.jsx';
import api from '../../api.js'; 
// Adicionando a importação do CSS de layout da tela anterior para que a tela não fique em branco.
import '../CadastroAtividade/CadastroAtividade.css'; 

const CadastroAluno = () => {
    // Estado para o aluno selecionado (target do drop)
    const [alunoSelecionado, setAlunoSelecionado] = useState(null); 
    // Estado para forçar a recarga dos alunos após o drop
    const [refreshAlunoKey, setRefreshAlunoKey] = useState(0); 
    // Estado para forçar a recarga das listas (se você precisar criar listas nesta tela)
    const [refreshListaKey, setRefreshListaKey] = useState(0); 

    // --- Lógica de Drag and Drop (Lista para Aluno) ---

    const handleDropLista = async (alunoId, listaId) => {
        if (!alunoSelecionado || alunoSelecionado.id !== alunoId) return;

        // Verifica se a lista já está associada ao aluno
        const listasAtuais = alunoSelecionado.listas || [];
        const jaExiste = listasAtuais.some(l => l.id === listaId);

        if (jaExiste) {
            alert("Esta lista já está associada a este aluno.");
            return;
        }
        
        // Payload: { lista_id: int }
        const dadosParaEnvio = {
            lista_id: listaId,
        };

        try {
            await api.post(`/alunos/${alunoId}/listas`, dadosParaEnvio);
            
            // Recarrega os dados do aluno para atualizar o estado
            const response = await api.get(`/alunos/${alunoId}`);
            
            setAlunoSelecionado(response.data);
            alert(`Lista adicionada ao aluno "${alunoSelecionado.nome}"!`);
            
            setRefreshAlunoKey(prev => prev + 1);

        } catch (error) {
            console.error('Erro ao adicionar lista ao aluno:', error.response ? error.response.data : error.message);
            alert('Erro ao atualizar o aluno. Verifique o console.');
        }
    };
    
    // --- Lógica de Criação de Aluno ---
    const handleCreateAluno = async () => {
        const nomeAluno = prompt("Digite o nome do novo aluno:");
        
        if (!nomeAluno || nomeAluno.trim() === "") {
            alert("O aluno precisa de um nome.");
            return;
        }

        const dadosParaEnvio = {
            nome: nomeAluno,
            idade: null, 
            observacoes: null,
            listas: [],
            // **IMPORTANTE**: Ajuste '1' para o ID real do professor logado, se necessário!
            usuarios: [1], 
        };

        try {
            await api.post('/alunos/', dadosParaEnvio);
            alert(`Aluno "${nomeAluno}" criado com sucesso!`);
            setRefreshAlunoKey(prev => prev + 1); 
            
        } catch (error) {
            console.error('Erro ao criar aluno:', error.response ? error.response.data : error.message);
            alert('Erro ao criar o aluno. Verifique o console.');
        }
    };


    return (
        <main style={{ padding: '2rem' }}>
            <TituloGrande>ALUNOS & LISTAS</TituloGrande>
        
            <div className="cadastro-container">
          
                {/* COLUNA 1: Lista de Listas (Drag Source) */}
                <div className="col box-bege">
                    <div className="lista-box">
                        <ListaAtividadeList 
                            refreshKey={refreshListaKey} 
                            onDragStart={(listaId) => listaId}
                        /> 
                    </div>
                </div>

                {/* COLUNA 2: Lista de Alunos e Detalhes (DROP TARGET) */}
                <div className="col col-lista-detalhes-wrap">
                    <AlunoList 
                        refreshKey={refreshAlunoKey} 
                        onSelectAluno={setAlunoSelecionado}
                        onDropLista={handleDropLista} 
                        alunoSelecionado={alunoSelecionado}
                    />
                    
                    {/* Botão para Criar Aluno */}
                    <div className="botoes-edicao" style={{ marginTop: '10px', flexShrink: 0 }}>
                        <BotaoVerde 
                            className="botao-base" 
                            onClick={handleCreateAluno}
                            style={{ backgroundColor: '#007bff' }}
                        >
                            Cadastrar Novo Aluno
                        </BotaoVerde>
                    </div>
                </div>
                
                {/* COLUNA 3: Detalhes do Aluno */}
                <div className="col box-bege descricao-col">
                    <h3 style={{ flexShrink: 0 }}>
                        {alunoSelecionado ? `Detalhes/Edição do Aluno: ${alunoSelecionado.nome}` : 'Detalhes do Aluno'}
                    </h3>
                    <p style={{marginTop: '20px'}}>
                        **ID:** {alunoSelecionado?.id}<br/>
                        **Idade:** {alunoSelecionado?.idade || 'N/A'}<br/>
                        **Observações:** {alunoSelecionado?.observacoes || 'Nenhuma'}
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

            <div style={{ marginTop: '2rem' }}>
                <Link to="/dashboard">
                    <button>Voltar</button>
                </Link>
            </div>
        </main>
    );
};

export default CadastroAluno;