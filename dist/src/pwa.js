import { app } from './state.js';

/* Instalação PWA — ação única em Configurações; sem alterar dados ou preferências. */
const createInstallPanel=globalThis.RetomarSuite.createInstallPanel;
app.installPanel=createInstallPanel('h3');
