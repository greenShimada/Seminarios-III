import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api.js';
import BotaoVerde from '../../components/BotaoVerde.jsx';
import TituloGrande from '../../components/TituloGrande.jsx';
import Subtitulo from '../../components/Subtitulo.jsx';
import colors from "../../assets/colors.jsx";
import BotaoBege from '../../components/BotaoBege.jsx';
import '../Login/Login.css';
import '../Screen.css';

const Registro = () => {
  const [nome, setNome] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleRegistro = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (nome == "" || senha == "") {
        setError("Nome não pode ser vazio!");
        return;
      }

      if (nome.length <= 4 || senha.length <= 4) {
        setError("Login e senha deve ter no minimo 5 digitos!");
        return;
      }

      await api.post('/usuarios/', { nome, senha });
      setSuccess('Usuário registrado com sucesso! Redirecionando para login...');
      
      setTimeout(() => {
        navigate('/login');
      }, 1500); // redireciona após 1,5s
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Erro ao registrar usuário!');
    }
  };

  return (
    <div className="screen">
      <TituloGrande>Crie sua conta</TituloGrande>
      <Subtitulo>Preencha seus dados para registrar</Subtitulo>
      
      <div className="login-box" style={{ backgroundColor: colors.begeClaro }}>
        <form className="login-form" onSubmit={handleRegistro}>
          <input
            type="text"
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
        {success && <p className="login-success">{success}</p>}
      </div>

      <BotaoVerde onClick={handleRegistro}>Registrar</BotaoVerde>
      <BotaoBege onClick={() => navigate('/login')} className="botaoRetorna">Voltar ao Login</BotaoBege>
    </div>
  );
};

export default Registro;
