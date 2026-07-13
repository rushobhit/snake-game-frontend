import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

/**
 * React Concept: Mounting the Virtual DOM
 * 
 * In a traditional HTML page, the browser directly builds and updates a tree of elements 
 * (the Document Object Model, or DOM). React changes this by building its own lightweight 
 * memory-based DOM (the "Virtual DOM").
 * 
 * 1. ReactDOM.createRoot: This tells React to take control of a specific HTML element 
 *    (in this case, the div with id='root' inside index.html) and treat it as the root 
 *    for all React rendering.
 * 
 * 2. .render(): This mounts our top-level component (<App />) inside that root element, 
 *    instructing React to compute the layout and inject the generated HTML elements into the browser page.
 * 
 * 3. React.StrictMode: A special wrapper tool that doesn't render any visible UI. 
 *    Instead, it checks for potential bugs during development, such as legacy code, 
 *    unsafe lifecycle methods, or unintentional side effects by running rendering cycles twice.
 */
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);