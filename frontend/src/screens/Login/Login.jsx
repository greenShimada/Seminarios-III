import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api.js';
import BotaoVerde from '../../components/BotaoVerde.jsx';
import TituloGrande from '../../components/TituloGrande.jsx';
import Subtitulo from '../../components/Subtitulo.jsx';
import colors from "../../assets/colors.jsx";
import BotaoAzul from '../../components/BotaoAzul.jsx';
import '../Login/Login.css';
import '../Screen.css'
import BotaoBege from '../../components/BotaoBege.jsx';


const Login = ({ setToken }) => {
  const [nome, setNome] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await api.post('/login', { nome: nome, senha });
      const { token } = response.data;

      setToken(token);
      localStorage.setItem('token', token);
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      setError('Nome ou senha inválidos!');
    }
  };

  return (
    <div className="screen">
      <TituloGrande>Ola, professor!</TituloGrande>
      <Subtitulo>Preencha suas credenciais</Subtitulo>
        <div className="login-box" style={{ backgroundColor: colors.begeClaro }}>
        <form className="login-form" onSubmit={handleLogin}>
          <input
            type="nome"
            placeholder="Nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Senha"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
          />
        </form>
        {error && <p className="login-error">{error}</p>}
      </div>

      <BotaoVerde onClick={handleLogin}>Login</BotaoVerde>
      <BotaoBege onClick={() => navigate('/')}className="botaoRetorna">Retornar</BotaoBege>
    </div>
  );
};

export default Login;
