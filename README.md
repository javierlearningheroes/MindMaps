# 🧠 MindMaps AI

Una aplicación web inteligente para generar mapas mentales automáticamente a partir de documentos PDF, texto o archivos multimedia.

![MindMaps AI](https://img.shields.io/badge/MindMaps-AI%20Powered-blue)
![Version](https://img.shields.io/badge/version-1.0.0-green)
![License](https://img.shields.io/badge/license-MIT-yellow)

## ✨ Características

### 🎯 **Procesamiento Inteligente**
- **Análisis de PDFs**: Extracción automática de texto usando PDF.js
- **Análisis semántico**: Identificación de conceptos clave y relaciones
- **Categorización automática**: Organización por temas y jerarquías
- **Sumarización inteligente**: Reducción de documentos largos

### 🎨 **Interfaz Moderna**
- **Diseño oscuro**: Interfaz estilo Vercel V0
- **Estados visuales**: Input → Processing → Result
- **Animaciones suaves**: Transiciones y efectos modernos
- **Responsive**: Adaptado a todos los dispositivos

### 📊 **Mapas Mentales Horizontales**
- **Layout izquierda → derecha**: Flujo natural de lectura
- **Conexiones visuales**: Líneas que conectan conceptos relacionados
- **Colores por nivel**: Sistema visual jerarquico
- **Zoom interactivo**: Navegación fluida del mapa

### 📁 **Formatos Soportados**
- 📄 **PDFs**: Extracción completa de texto
- 🖼️ **Imágenes**: JPG, PNG
- 🎵 **Audio**: MP3, WAV
- 🎥 **Video**: MP4, AVI, MOV
- 📝 **Texto**: Análisis directo

## 🚀 Instalación y Uso

### Prerequisitos
- Navegador web moderno (Chrome, Firefox, Safari, Edge)
- Servidor web local (Python, Node.js, o cualquier servidor HTTP)

### Instalación Rápida

1. **Clona el repositorio**:
```bash
git clone https://github.com/javierlearningheroes/MindMaps.git
cd MindMaps
```

2. **Inicia el servidor local**:

**Con Python 3**:
```bash
python3 -m http.server 8000
```

**Con Node.js**:
```bash
npx http-server -p 8000
```

**Con PHP**:
```bash
php -S localhost:8000
```

3. **Abre en el navegador**:
```
http://localhost:8000
```

## 📖 Cómo Usar

### 1. **Interfaz de Entrada**
- Arrastra y suelta archivos PDF en el área de carga
- O escribe/pega texto directamente en el área de texto
- Usa las plantillas rápidas para estructuras predefinidas

### 2. **Procesamiento**
- La aplicación extrae el contenido automáticamente
- Analiza conceptos clave y estructura jerárquica
- Muestra progreso visual con 4 pasos de procesamiento

### 3. **Mapa Mental**
- Se genera un mapa horizontal (izquierda → derecha)
- Nodo central → Conceptos principales → Subcategorías → Detalles
- Conexiones visuales muestran relaciones
- Controles de zoom y navegación

### 4. **Exportación**
- Descarga el mapa mental como JSON
- Estructura preservada para análisis posterior

## 🏗️ Arquitectura

### **Frontend**
- **HTML5**: Estructura semántica moderna
- **CSS3**: Variables CSS, Grid, Flexbox, animaciones
- **JavaScript ES6+**: Módulos, async/await, clases

### **Componentes Principales**

#### 🧮 **ModernMindMapInterface** (`script-modern.js`)
```javascript
class ModernMindMapInterface {
    // Gestión de estados: input → processing → mindmap
    // Manejo de eventos y UI
    // Integración con procesadores
}
```

#### 📄 **PDFProcessor** (`pdf-processor.js`)
```javascript
class PDFProcessor {
    // Extracción de texto de PDFs usando PDF.js
    // Sumarización inteligente
    // Análisis de frecuencia de palabras
}
```

#### 🧠 **HorizontalMindMapProcessor** (`horizontal-mindmap-processor.js`)
```javascript
class HorizontalMindMapProcessor {
    // Análisis semántico profundo
    // Generación de estructura horizontal
    // Categorización automática
}
```

### **Flujo de Datos**
```
PDF/Texto → Extracción → Análisis → Estructuración → Visualización
```

## 🎨 Estilos y Temas

### **Variables CSS**
```css
:root {
    --bg-primary: #0a0a0a;
    --accent-primary: #3b82f6;
    --text-primary: #ffffff;
    /* ... más variables */
}
```

### **Componentes Estilizados**
- **Nodos**: Colores por nivel jerárquico
- **Conexiones**: Gradientes y transiciones
- **Animaciones**: Hover, focus, loading states

## 🔧 Configuración Avanzada

### **Personalizar Categorías**
En `horizontal-mindmap-processor.js`:
```javascript
this.keywordCategories = {
    'tecnología': ['software', 'hardware', 'sistema'],
    'negocio': ['empresa', 'mercado', 'cliente'],
    // Agrega tus propias categorías
};
```

### **Ajustar Layout**
Modifica posiciones en `createHorizontalMindMap()`:
```javascript
// Cambiar posición de columnas
x: 15, // Central (15%)
x: 35, // Nivel 1 (35%)
x: 60, // Nivel 2 (60%)
x: 85, // Nivel 3 (85%)
```

## 📚 Ejemplos de Uso

### **Documento Académico**
```
Tesis.pdf → [Introducción] → [Marco Teórico] → [Metodología] → [Resultados] → [Conclusiones]
```

### **Reporte de Negocio**
```
Report.pdf → [Ejecutivo] → [Análisis] → [Recomendaciones] → [Acciones]
```

### **Manual Técnico**
```
Manual.pdf → [Instalación] → [Configuración] → [Uso] → [Troubleshooting]
```

## 🤝 Contribuir

1. **Fork** el repositorio
2. **Crea** una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. **Commit** tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. **Push** a la rama (`git push origin feature/AmazingFeature`)
5. **Abre** un Pull Request

### **Áreas de Mejora**
- 🔌 Integración con APIs de IA (OpenAI, Claude)
- 📱 App móvil nativa
- 🎨 Más temas visuales
- 📊 Exportación a más formatos (SVG, PNG, PDF)
- 🔍 Búsqueda dentro del mapa mental
- 👥 Colaboración en tiempo real

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 👨‍💻 Autor

**Javier Learning Heroes**
- GitHub: [@javierlearningheroes](https://github.com/javierlearningheroes)
- Proyecto: [MindMaps AI](https://github.com/javierlearningheroes/MindMaps)

## 🙏 Agradecimientos

- [PDF.js](https://mozilla.github.io/pdf.js/) - Procesamiento de PDFs
- [Inter Font](https://fonts.google.com/specimen/Inter) - Tipografía moderna
- [Vercel](https://vercel.com) - Inspiración de diseño

---

**⭐ ¡Si este proyecto te resulta útil, considera darle una estrella!**