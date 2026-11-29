import { useState } from 'react';
import './App.css';
import { Header } from "./components/header/Header.jsx";
import { configData } from './configs/configData.js';

function App() {

  return (
    <div className='app'>
      <Header configData={configData.header} />
    </div>
  )
}

export default App
