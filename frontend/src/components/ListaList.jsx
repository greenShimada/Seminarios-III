import React, { useState, useEffect } from 'react';
import api from '../api.js';
import AddListaForm from './AddListaForm';

const ListaList = ({ onSelectLista }) => { // recebe callback do pai
  const [listas, setListas] = useState([]);

  const fetchListas = async () => {
    try {
      const response = await api.get('/listas');
      setListas(response.data);
    } catch (error) {
      console.error('Erro ao buscar listas', error);
    }
  };

  useEffect(() => {
    fetchListas();
  }, []);

  const handleClick = (lista) => {
    console.log('Lista selecionada:', lista); // evento qualquer
    if (onSelectLista) onSelectLista(lista);
  };

  return (
    <div className="lista-container">
      <ul className="lista-list" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {listas.map((lista) => (
          <li
            key={lista.id}
            onClick={() => handleClick(lista)}
            style={{
              padding: '12px',
              borderRadius: '6px',
              backgroundColor: '#f5f0d6', // bege claro
              marginBottom: '10px',
              cursor: 'pointer',
              fontWeight: '500',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}
          >
            {lista.nome}
          </li>
        ))}
      </ul>
      
    </div>
  );
};

export default ListaList;
