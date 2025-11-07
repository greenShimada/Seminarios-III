import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AtividadeList from '../../components/AtividadeList';
import ListaList from '../../components/ListaList';
import TituloGrande from '../../components/TituloGrande.jsx';
import Subtitulo from '../../components/Subtitulo.jsx';
import BotaoVerde from '../../components/BotaoVerde.jsx';
import colors from '../../assets/colors.jsx';
import '../CadastroAtividade/CadastroAtividade.css';

const Cadastro = () => {
  const [atividadeSelecionada, setAtividadeSelecionada] = useState(null);

  return (
    <main style={{ padding: '2rem' }}>
      <TituloGrande>ATIVIDADES & LISTAS</TituloGrande>
    
      <div className="cadastro-container">
    
        <div className="col box-bege">
          <div className="lista-box">
            <AtividadeList />
          </div>
          <BotaoVerde className="botao-base">Cadastrar Atividade</BotaoVerde>
        </div>

        <div className="col box-bege descricao-col">
          <h3>Descrição da Atividade</h3>
          <textarea
            placeholder={atividadeSelecionada ? `Descrição de ${atividadeSelecionada}` : "Selecione uma atividade..."}
            rows={6}
          />
          <div className="opcoes">
            <label>
              <input type="radio" name="opcaoCorreta" />
              Opção 1
            </label>
            <label>
              <input type="radio" name="opcaoCorreta" />
              Opção 2
            </label>
            <label>
              <input type="radio" name="opcaoCorreta" />
              Opção 3
            </label>
            <label>
              <input type="radio" name="opcaoCorreta" />
              Opção 4
            </label>
          </div>
        </div>
        
        <div className="col box-bege">
          <div className="lista-box">
            <ListaList />
          </div>
          <BotaoVerde className="botao-base">Cadastrar Lista</BotaoVerde>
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

export default Cadastro;
