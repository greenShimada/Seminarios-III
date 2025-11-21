// screens/Dashboard.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../Screen.css';
import TituloGrande from '../../components/TituloGrande.jsx';
import Subtitulo from '../../components/Subtitulo.jsx';
import BotaoVerde from '../../components/BotaoVerde.jsx';
import "../Dashboard/Dashboard.css"

const Dashboard = () => {
  const navigate = useNavigate();
  const [listas, setListas] = useState([]);
  const [alunos, setAlunos] = useState([]);
  const [usuario, setUsuario] = useState(null); 

  const token = localStorage.getItem('token'); 
  
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  };

  useEffect(() => {
    fetch('http://localhost:8000/professores/perfil/', { headers })
      .then(res => res.json())
      .then(data => setUsuario(data))
      .catch(err => console.error(err));
  }, []); 


  useEffect(() => {

    if (!usuario || !usuario.id) return;


    fetch('http://localhost:8000/listas/', { headers })
      .then(res => res.json())
      .then(data => setListas(data))
      .catch(err => console.error(err));

    fetch('http://localhost:8000/alunos/', { headers })
      .then(res => res.json())
      .then(data => {
        const meusAlunos = data.filter(aluno => 
            aluno.professores?.some(u => u.id === usuario.id)
        );
        setAlunos(meusAlunos);
      })
      .catch(err => console.error(err));

  }, [usuario?.id]); 
  return (
    <div className='screen'>
      <TituloGrande>DASHBOARD</TituloGrande>
      <Subtitulo>Olá, {usuario ? usuario.nome : 'Carregando...'}!</Subtitulo>

      <div className="cards-container">
        <div className="card">
          <h2>Suas listas:</h2>
          {listas.length > 0 ? (
            <ul>
              {listas.map(lista => (
                <li key={lista.id}>{lista.nome}</li>
              ))}
            </ul>
          ) : (
            <p>Nenhuma lista encontrada.</p>
          )}
          <BotaoVerde onClick={() => navigate('/cadastro')}>Painel de atividades</BotaoVerde>
        </div>

        <div className="card">
          <h2>Seus alunos:</h2>
          {alunos.length > 0 ? (
            <ul>
              {alunos.map(aluno => (
                <li key={aluno.id}>{aluno.nome}</li>
              ))}
            </ul>
          ) : (
            <p>Nenhum aluno associado.</p>
          )}
          <BotaoVerde onClick={() => navigate('/alunos/cadastro')}>Painel de alunos</BotaoVerde>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;