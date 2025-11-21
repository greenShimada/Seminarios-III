// App.jsx
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import WhoAreYou from './screens/WhoAreYou/WhoAreYou';
import Cadastro from './screens/CadastroAtividade/CadastroAtividade';
import Login from './screens/Login/Login';
import Dashboard from './screens/Dashboard/Dashboard';
import CadastroAluno from './screens/CadastroAluno/CadastroAluno';
import AlunoMain from './screens/AlunoMain/AlunoMain';
import Atividade from './screens/Atividade/Atividade';
import AtividadeFinalizada from './screens/AtividadeFinalizada/AtividadeFinalizada';
import Registro from './screens/Registro/Registro';
import './App.css';
import './styles.css';
import "@fontsource/fredoka-one";
import "@fontsource/fredoka";

const App = () => {
  const [token, setToken] = useState(localStorage.getItem('token') || '');

  return (
    <Router>
      <div className="container">
        <Routes>
          <Route path="/" element={<WhoAreYou />} />
          <Route path="/login" element={<Login setToken={setToken} />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/cadastro" element={<Cadastro />} />
          <Route path="/alunos/cadastro" element={<CadastroAluno />} />
          <Route path="/aluno/main" element={<AlunoMain />} />
          <Route path="/aluno/atividade/:id" element={<Atividade />} />
          <Route path="/aluno/finalizada" element={<AtividadeFinalizada />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/aluno/atividade/:listaId/:atividadeId" element={<Atividade />} /> 
        </Routes>
      </div>
    </Router>
  );
};

export default App;
