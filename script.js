// Analizador de texto inteligente
class TextAnalyzer {
    constructor() {
        this.stopWords = new Set([
            'el', 'la', 'de', 'que', 'y', 'a', 'en', 'un', 'es', 'se', 'no', 'te', 'lo', 'le', 'da', 'su',
            'por', 'son', 'con', 'para', 'al', 'del', 'los', 'las', 'una', 'uno', 'como', 'más', 'pero',
            'sus', 'me', 'ya', 'muy', 'mi', 'sin', 'sobre', 'este', 'era', 'también', 'han', 'hasta',
            'hay', 'donde', 'quien', 'desde', 'todos', 'durante', 'todos', 'esto', 'eso', 'era',
            'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
            'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
            'will', 'would', 'could', 'should', 'may', 'might', 'must', 'can', 'this', 'that', 'these',
            'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them'
        ]);

        this.conceptKeywords = {
            technology: ['tecnología', 'software', 'desarrollo', 'código', 'programación', 'sistema', 'aplicación', 'plataforma', 'digital', 'algoritmo', 'datos', 'base de datos', 'inteligencia artificial', 'machine learning'],
            business: ['negocio', 'empresa', 'mercado', 'cliente', 'producto', 'servicio', 'estrategia', 'ventas', 'marketing', 'finanzas', 'inversión', 'rentabilidad', 'competencia'],
            education: ['educación', 'aprendizaje', 'enseñanza', 'estudiante', 'profesor', 'curso', 'universidad', 'conocimiento', 'formación', 'capacitación'],
            health: ['salud', 'medicina', 'paciente', 'tratamiento', 'enfermedad', 'síntoma', 'diagnóstico', 'terapia', 'hospital', 'médico'],
            science: ['ciencia', 'investigación', 'experimento', 'hipótesis', 'teoría', 'análisis', 'método', 'resultado', 'conclusión', 'evidencia']
        };
    }

    analyzeText(text) {
        const cleanText = this.cleanText(text);
        const sentences = this.extractSentences(cleanText);
        const keywords = this.extractKeywords(cleanText);
        const concepts = this.identifyConcepts(keywords);
        const mainTopic = this.identifyMainTopic(keywords, concepts);
        const hierarchy = this.buildHierarchy(mainTopic, concepts, keywords, sentences);

        return {
            mainTopic,
            concepts,
            keywords,
            hierarchy,
            sentences,
            metadata: {
                wordCount: cleanText.split(' ').length,
                sentenceCount: sentences.length,
                complexity: this.calculateComplexity(text)
            }
        };
    }

    cleanText(text) {
        return text
            .toLowerCase()
            .replace(/[^\w\sáéíóúñü]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    extractSentences(text) {
        return text
            .split(/[.!?]+/)
            .map(s => s.trim())
            .filter(s => s.length > 10)
            .slice(0, 10);
    }

    extractKeywords(text) {
        const words = text.split(' ').filter(word => 
            word.length > 3 && 
            !this.stopWords.has(word) &&
            !/^\d+$/.test(word)
        );

        const wordFreq = {};
        words.forEach(word => {
            wordFreq[word] = (wordFreq[word] || 0) + 1;
        });

        const sortedWords = Object.entries(wordFreq)
            .sort((a, b) => {
                const scoreA = this.calculateWordScore(a[0], a[1], words.length);
                const scoreB = this.calculateWordScore(b[0], b[1], words.length);
                return scoreB - scoreA;
            })
            .slice(0, 15)
            .map(([word, freq]) => ({
                word,
                frequency: freq,
                score: this.calculateWordScore(word, freq, words.length)
            }));

        return sortedWords;
    }

    calculateWordScore(word, frequency, totalWords) {
        const relativeFreq = frequency / totalWords;
        const lengthScore = Math.min(word.length / 10, 1);
        const conceptScore = this.getConceptScore(word);
        return relativeFreq * 0.5 + lengthScore * 0.2 + conceptScore * 0.3;
    }

    getConceptScore(word) {
        for (const [category, keywords] of Object.entries(this.conceptKeywords)) {
            if (keywords.some(keyword => 
                word.includes(keyword) || keyword.includes(word)
            )) {
                return 1;
            }
        }
        return 0.1;
    }

    identifyConcepts(keywords) {
        const concepts = {};
        
        for (const [category, categoryKeywords] of Object.entries(this.conceptKeywords)) {
            const matchingKeywords = keywords.filter(kw => 
                categoryKeywords.some(ck => 
                    kw.word.includes(ck) || ck.includes(kw.word)
                )
            );
            
            if (matchingKeywords.length > 0) {
                concepts[category] = {
                    name: this.translateCategory(category),
                    keywords: matchingKeywords,
                    strength: matchingKeywords.reduce((sum, kw) => sum + kw.score, 0)
                };
            }
        }

        return concepts;
    }

    translateCategory(category) {
        const translations = {
            technology: 'Tecnología',
            business: 'Negocios',
            education: 'Educación',
            health: 'Salud',
            science: 'Ciencia'
        };
        return translations[category] || category;
    }

    identifyMainTopic(keywords, concepts) {
        const strongestConcept = Object.entries(concepts)
            .sort((a, b) => b[1].strength - a[1].strength)[0];

        if (strongestConcept && strongestConcept[1].strength > 0.5) {
            return strongestConcept[1].name;
        }

        if (keywords.length > 0) {
            return this.capitalizeFirst(keywords[0].word);
        }

        return 'Tema Principal';
    }

    buildHierarchy(mainTopic, concepts, keywords, sentences) {
        const hierarchy = {
            central: {
                id: 'central',
                text: mainTopic,
                level: 0,
                children: []
            }
        };

        const mainBranches = [];
        Object.entries(concepts).forEach(([category, concept]) => {
            mainBranches.push({
                id: `concept_${category}`,
                text: concept.name,
                level: 1,
                category: category,
                children: concept.keywords.slice(0, 3).map((kw, index) => ({
                    id: `keyword_${category}_${index}`,
                    text: this.capitalizeFirst(kw.word),
                    level: 2,
                    parent: `concept_${category}`
                }))
            });
        });

        const remainingSlots = Math.max(0, 5 - mainBranches.length);
        const directKeywords = keywords
            .filter(kw => !Object.values(concepts)
                .some(concept => concept.keywords.some(ckw => ckw.word === kw.word))
            )
            .slice(0, remainingSlots)
            .map((kw, index) => ({
                id: `direct_${index}`,
                text: this.capitalizeFirst(kw.word),
                level: 1,
                children: []
            }));

        hierarchy.central.children = [...mainBranches, ...directKeywords];

        return hierarchy;
    }

    calculateComplexity(text) {
        const sentences = text.split(/[.!?]+/).length;
        const words = text.split(' ').length;
        const avgWordsPerSentence = words / sentences;
        
        if (avgWordsPerSentence > 20) return 'high';
        if (avgWordsPerSentence > 15) return 'medium';
        return 'low';
    }

    capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
}

// Gestor de conexiones dinámicas
class ConnectionManager {
    constructor(container) {
        this.container = container;
        this.connections = new Map();
        this.svgNamespace = 'http://www.w3.org/2000/svg';
        this.svgContainer = null;
        this.initializeSVG();
    }

    initializeSVG() {
        this.svgContainer = document.createElementNS(this.svgNamespace, 'svg');
        this.svgContainer.setAttribute('class', 'connection-svg');
        this.svgContainer.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 1;
        `;
        
        const defs = document.createElementNS(this.svgNamespace, 'defs');
        
        const mainGradient = document.createElementNS(this.svgNamespace, 'linearGradient');
        mainGradient.setAttribute('id', 'mainConnectionGradient');
        mainGradient.innerHTML = `
            <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#764ba2;stop-opacity:0.8" />
        `;
        
        const secondaryGradient = document.createElementNS(this.svgNamespace, 'linearGradient');
        secondaryGradient.setAttribute('id', 'secondaryConnectionGradient');
        secondaryGradient.innerHTML = `
            <stop offset="0%" style="stop-color:#10b981;stop-opacity:0.8" />
            <stop offset="100%" style="stop-color:#059669;stop-opacity:0.6" />
        `;

        const shadowFilter = document.createElementNS(this.svgNamespace, 'filter');
        shadowFilter.setAttribute('id', 'connectionShadow');
        shadowFilter.innerHTML = `
            <feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity="0.2"/>
        `;

        defs.appendChild(mainGradient);
        defs.appendChild(secondaryGradient);
        defs.appendChild(shadowFilter);
        this.svgContainer.appendChild(defs);
        
        this.container.appendChild(this.svgContainer);
        this.addConnectionStyles();
    }

    createConnection(fromNodeId, toNodeId, connectionType = 'main') {
        const connectionId = `${fromNodeId}-${toNodeId}`;
        
        if (this.connections.has(connectionId)) {
            return this.connections.get(connectionId);
        }

        const connection = {
            id: connectionId,
            fromNodeId,
            toNodeId,
            type: connectionType,
            element: null,
            isVisible: true
        };

        connection.element = this.createConnectionElement(connection);
        this.connections.set(connectionId, connection);
        
        return connection;
    }

    createConnectionElement(connection) {
        const path = document.createElementNS(this.svgNamespace, 'path');
        path.setAttribute('class', `connection connection-${connection.type}`);
        path.setAttribute('data-connection-id', connection.id);
        
        const styles = this.getConnectionStyles(connection.type);
        Object.entries(styles).forEach(([key, value]) => {
            path.style[key] = value;
        });

        path.style.strokeDasharray = '5,5';
        path.style.animation = 'connectionAppear 1s ease-out forwards';
        
        this.svgContainer.appendChild(path);
        return path;
    }

    getConnectionStyles(type) {
        const baseStyles = {
            fill: 'none',
            strokeWidth: '2',
            filter: 'url(#connectionShadow)',
            transition: 'all 0.3s ease'
        };

        switch (type) {
            case 'main':
                return {
                    ...baseStyles,
                    stroke: 'url(#mainConnectionGradient)',
                    strokeWidth: '3'
                };
            case 'secondary':
                return {
                    ...baseStyles,
                    stroke: 'url(#secondaryConnectionGradient)',
                    strokeWidth: '2'
                };
            default:
                return {
                    ...baseStyles,
                    stroke: '#94a3b8'
                };
        }
    }

    updateConnection(connectionId, fromNode, toNode) {
        const connection = this.connections.get(connectionId);
        if (!connection || !connection.element) return;

        const fromRect = fromNode.getBoundingClientRect();
        const toRect = toNode.getBoundingClientRect();
        const containerRect = this.container.getBoundingClientRect();

        const fromX = fromRect.left - containerRect.left + fromRect.width / 2;
        const fromY = fromRect.top - containerRect.top + fromRect.height / 2;
        const toX = toRect.left - containerRect.left + toRect.width / 2;
        const toY = toRect.top - containerRect.top + toRect.height / 2;

        const pathData = this.createCurvePath(fromX, fromY, toX, toY);
        connection.element.setAttribute('d', pathData);
    }

    createCurvePath(fromX, fromY, toX, toY) {
        const dx = toX - fromX;
        const dy = toY - fromY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        const curvature = Math.min(distance * 0.3, 100);
        
        let cp1x, cp1y, cp2x, cp2y;
        
        if (Math.abs(dx) > Math.abs(dy)) {
            cp1x = fromX + curvature;
            cp1y = fromY;
            cp2x = toX - curvature;
            cp2y = toY;
        } else {
            cp1x = fromX;
            cp1y = fromY + curvature;
            cp2x = toX;
            cp2y = toY - curvature;
        }

        return `M ${fromX} ${fromY} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${toX} ${toY}`;
    }

    updateAllConnections() {
        this.connections.forEach((connection) => {
            const fromNode = document.querySelector(`[data-node-id="${connection.fromNodeId}"]`);
            const toNode = document.querySelector(`[data-node-id="${connection.toNodeId}"]`);
            
            if (fromNode && toNode) {
                this.updateConnection(connection.id, fromNode, toNode);
            }
        });
    }

    removeConnection(connectionId) {
        const connection = this.connections.get(connectionId);
        if (connection && connection.element) {
            connection.element.remove();
            this.connections.delete(connectionId);
        }
    }

    clearAllConnections() {
        this.connections.forEach((connection) => {
            if (connection.element) {
                connection.element.remove();
            }
        });
        this.connections.clear();
    }

    addConnectionStyles() {
        if (document.querySelector('#connection-styles')) return;

        const style = document.createElement('style');
        style.id = 'connection-styles';
        style.textContent = `
            @keyframes connectionAppear {
                from {
                    opacity: 0;
                    stroke-dashoffset: 20;
                }
                to {
                    opacity: 1;
                    stroke-dashoffset: 0;
                }
            }

            .connection {
                cursor: pointer;
            }

            .connection:hover {
                stroke-width: 4;
                filter: drop-shadow(0 0 8px currentColor);
            }

            .connection-main:hover {
                stroke-width: 5;
            }

            .connection-secondary:hover {
                stroke-width: 3;
            }
        `;
        document.head.appendChild(style);
    }

    destroy() {
        this.clearAllConnections();
        if (this.svgContainer) {
            this.svgContainer.remove();
        }
    }
}

// Generador de mapas mentales inteligente
class ClaudeMindMapProcessor {
    constructor() {
        this.textAnalyzer = new TextAnalyzer();
        this.mockMode = true;
    }

    async processTTextContent(textContent) {
        if (!textContent || textContent.trim().length === 0) {
            throw new Error('No text content provided');
        }

        // Análisis inteligente del texto
        const analysis = this.textAnalyzer.analyzeText(textContent);
        
        // Simular delay de processing
        await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 1000));
        
        // Generar mapa mental basado en el análisis
        return this.generateIntelligentMindMap(analysis);
    }

    generateIntelligentMindMap(analysis) {
        const nodes = [];
        const connections = [];

        // Nodo central
        const centralNode = {
            id: 'central',
            text: analysis.mainTopic,
            level: 0,
            x: 50,
            y: 50,
            color: '#667eea'
        };
        nodes.push(centralNode);

        // Nodos principales basados en conceptos y keywords
        const mainConcepts = this.extractMainConcepts(analysis);
        const nodePositions = this.calculateRadialPositions(mainConcepts.length, 35);

        mainConcepts.forEach((concept, index) => {
            const position = nodePositions[index];
            const mainNode = {
                id: `main_${index}`,
                text: concept.text,
                level: 1,
                x: position.x,
                y: position.y,
                color: this.getColorForConcept(concept.category || 'default', index)
            };
            nodes.push(mainNode);

            // Conexión al nodo central
            connections.push({
                from: 'central',
                to: mainNode.id,
                type: 'main'
            });

            // Nodos secundarios si existen
            if (concept.children && concept.children.length > 0) {
                concept.children.forEach((child, childIndex) => {
                    const childPosition = this.calculateChildPosition(position, childIndex, concept.children.length);
                    const secondaryNode = {
                        id: `secondary_${index}_${childIndex}`,
                        text: child.text,
                        level: 2,
                        x: childPosition.x,
                        y: childPosition.y,
                        color: this.getColorForLevel(2)
                    };
                    nodes.push(secondaryNode);

                    connections.push({
                        from: mainNode.id,
                        to: secondaryNode.id,
                        type: 'secondary'
                    });
                });
            }
        });

        return {
            central_topic: analysis.mainTopic,
            nodes: nodes,
            connections: connections,
            metadata: {
                generated_at: new Date().toISOString(),
                node_count: nodes.length,
                analysis_data: {
                    complexity: analysis.metadata.complexity,
                    word_count: analysis.metadata.wordCount,
                    concepts: Object.keys(analysis.concepts).length
                }
            }
        };
    }

    extractMainConcepts(analysis) {
        const concepts = [];

        // Añadir conceptos identificados
        Object.entries(analysis.concepts).forEach(([category, concept]) => {
            concepts.push({
                text: concept.name,
                category: category,
                strength: concept.strength,
                children: concept.keywords.slice(0, 2).map(kw => ({
                    text: this.capitalizeFirst(kw.word),
                    strength: kw.score
                }))
            });
        });

        // Añadir keywords importantes si no hay suficientes conceptos
        const remainingSlots = Math.max(0, 6 - concepts.length);
        analysis.keywords.slice(0, remainingSlots).forEach((keyword, index) => {
            if (!concepts.some(c => c.children?.some(child => child.text.toLowerCase().includes(keyword.word)))) {
                concepts.push({
                    text: this.capitalizeFirst(keyword.word),
                    category: 'keyword',
                    strength: keyword.score,
                    children: []
                });
            }
        });

        // Ordenar por relevancia
        return concepts
            .sort((a, b) => (b.strength || 0) - (a.strength || 0))
            .slice(0, 6);
    }

    calculateRadialPositions(count, radius) {
        const positions = [];
        const angleStep = 360 / count;

        for (let i = 0; i < count; i++) {
            const angle = (i * angleStep) * (Math.PI / 180);
            const x = 50 + radius * Math.cos(angle);
            const y = 50 + radius * Math.sin(angle);
            
            positions.push({
                x: Math.max(10, Math.min(90, x)),
                y: Math.max(10, Math.min(90, y))
            });
        }

        return positions;
    }

    calculateChildPosition(parentPosition, childIndex, totalChildren) {
        const angle = (childIndex * 60 / totalChildren - 30) * (Math.PI / 180);
        const distance = 15;
        
        const x = parentPosition.x + distance * Math.cos(angle);
        const y = parentPosition.y + distance * Math.sin(angle);
        
        return {
            x: Math.max(5, Math.min(95, x)),
            y: Math.max(5, Math.min(95, y))
        };
    }

    getColorForConcept(category, index) {
        const conceptColors = {
            technology: '#0ea5e9',
            business: '#22c55e',
            education: '#eab308',
            health: '#ef4444',
            science: '#8b5cf6',
            default: '#64748b'
        };

        const fallbackColors = ['#0ea5e9', '#22c55e', '#eab308', '#ef4444', '#8b5cf6', '#f59e0b'];
        
        return conceptColors[category] || fallbackColors[index % fallbackColors.length];
    }

    getColorForLevel(level) {
        const levelColors = {
            0: '#667eea',
            1: '#0ea5e9',
            2: '#22c55e',
            3: '#eab308'
        };
        return levelColors[level] || '#94a3b8';
    }

    capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
}

// Interfaz principal actualizada
class MindMapInterface {
    constructor() {
        this.uploadedFiles = [];
        this.textContent = '';
        this.claudeProcessor = new ClaudeMindMapProcessor();
        this.savedMindMaps = this.loadSavedMindMaps();
        this.isProcessing = false;
        this.connectionManager = null;
        this.zoomLevel = 1;
        
        this.initializeElements();
        this.attachEventListeners();
        this.updateGenerateButton();
        this.initializeConnectionManager();
        this.initializeFullscreenEditor();
    }

    initializeElements() {
        this.fileUploadArea = document.getElementById('fileUploadArea');
        this.fileInput = document.getElementById('fileInput');
        this.textInput = document.getElementById('textInput');
        this.generateBtn = document.getElementById('generateBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.previewContainer = document.getElementById('previewContainer');
        this.statusInfo = document.getElementById('statusInfo');
        this.zoomInBtn = document.getElementById('zoomIn');
        this.zoomOutBtn = document.getElementById('zoomOut');
        this.resetZoomBtn = document.getElementById('resetZoom');
    }

    initializeConnectionManager() {
        this.connectionManager = new ConnectionManager(this.previewContainer);
    }

    initializeFullscreenEditor() {
        const previewHeader = document.querySelector('.preview-header');
        if (previewHeader) {
            const fullscreenBtn = document.createElement('button');
            fullscreenBtn.className = 'control-btn fullscreen-btn';
            fullscreenBtn.innerHTML = '⛶';
            fullscreenBtn.title = 'Modo Fullscreen';
            fullscreenBtn.addEventListener('click', () => this.openFullscreenEditor());

            const controls = previewHeader.querySelector('.preview-controls');
            if (controls) {
                controls.insertBefore(fullscreenBtn, controls.firstChild);
            }
        }
    }

    openFullscreenEditor() {
        const fullscreenContainer = document.createElement('div');
        fullscreenContainer.className = 'fullscreen-editor';
        fullscreenContainer.innerHTML = `
            <div class="fullscreen-header">
                <h2>Editor de Mapa Mental - Fullscreen</h2>
                <button class="btn-danger" id="closeFullscreenBtn">✕ Cerrar</button>
            </div>
            <div class="fullscreen-content">
                <div class="mindmap-container-full" id="fullscreenMindmapContainer">
                    <div class="fullscreen-placeholder">
                        <div class="placeholder-icon">🧠</div>
                        <p>Vista ampliada del mapa mental</p>
                    </div>
                </div>
                <div class="fullscreen-zoom-controls">
                    <button class="zoom-btn" id="fullscreenZoomOut">-</button>
                    <span class="zoom-level" id="fullscreenZoomLevel">100%</span>
                    <button class="zoom-btn" id="fullscreenZoomIn">+</button>
                    <button class="zoom-btn" id="fullscreenZoomReset">⌂</button>
                </div>
            </div>
        `;

        document.body.appendChild(fullscreenContainer);
        document.body.style.overflow = 'hidden';

        // Transferir contenido
        const originalContent = this.previewContainer.innerHTML;
        const fullscreenContent = fullscreenContainer.querySelector('#fullscreenMindmapContainer');
        fullscreenContent.innerHTML = originalContent;

        // Inicializar conexiones en fullscreen
        const fullscreenConnectionManager = new ConnectionManager(fullscreenContent);
        
        // Recrear conexiones
        setTimeout(() => {
            const nodes = fullscreenContent.querySelectorAll('.mindmap-node');
            const centralNode = Array.from(nodes).find(n => n.classList.contains('central'));
            
            if (centralNode) {
                Array.from(nodes).forEach(node => {
                    if (!node.classList.contains('central')) {
                        const connection = fullscreenConnectionManager.createConnection(
                            'central',
                            node.getAttribute('data-node-id') || 'node_' + Date.now(),
                            node.classList.contains('level-1') ? 'main' : 'secondary'
                        );
                        fullscreenConnectionManager.updateAllConnections();
                    }
                });
            }
        }, 100);

        // Event listeners
        const closeBtn = fullscreenContainer.querySelector('#closeFullscreenBtn');
        closeBtn.addEventListener('click', () => {
            fullscreenContainer.remove();
            document.body.style.overflow = 'auto';
            fullscreenConnectionManager.destroy();
        });

        // Controles de zoom
        let fullscreenZoomLevel = 1;
        const zoomIn = fullscreenContainer.querySelector('#fullscreenZoomIn');
        const zoomOut = fullscreenContainer.querySelector('#fullscreenZoomOut');
        const zoomReset = fullscreenContainer.querySelector('#fullscreenZoomReset');
        const zoomDisplay = fullscreenContainer.querySelector('#fullscreenZoomLevel');

        const updateFullscreenZoom = () => {
            fullscreenContent.style.transform = `scale(${fullscreenZoomLevel})`;
            fullscreenContent.style.transformOrigin = 'center center';
            zoomDisplay.textContent = Math.round(fullscreenZoomLevel * 100) + '%';
        };

        zoomIn.addEventListener('click', () => {
            fullscreenZoomLevel = Math.min(3, fullscreenZoomLevel + 0.2);
            updateFullscreenZoom();
        });

        zoomOut.addEventListener('click', () => {
            fullscreenZoomLevel = Math.max(0.3, fullscreenZoomLevel - 0.2);
            updateFullscreenZoom();
        });

        zoomReset.addEventListener('click', () => {
            fullscreenZoomLevel = 1;
            updateFullscreenZoom();
        });

        // Escape para cerrar
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                closeBtn.click();
                document.removeEventListener('keydown', handleEscape);
            }
        };
        document.addEventListener('keydown', handleEscape);
    }

    attachEventListeners() {
        this.fileUploadArea.addEventListener('click', (e) => {
            if (e.target === this.fileUploadArea || e.target.closest('.file-upload-area')) {
                this.fileInput.click();
            }
        });
        
        this.fileUploadArea.addEventListener('dragover', this.handleDragOver.bind(this));
        this.fileUploadArea.addEventListener('dragleave', this.handleDragLeave.bind(this));
        this.fileUploadArea.addEventListener('drop', this.handleDrop.bind(this));
        
        this.fileInput.addEventListener('change', this.handleFileSelect.bind(this));
        this.textInput.addEventListener('input', this.handleTextInput.bind(this));
        
        this.generateBtn.addEventListener('click', this.handleGenerate.bind(this));
        this.clearBtn.addEventListener('click', this.handleClear.bind(this));
        
        this.zoomInBtn.addEventListener('click', () => this.adjustZoom(0.1));
        this.zoomOutBtn.addEventListener('click', () => this.adjustZoom(-0.1));
        this.resetZoomBtn.addEventListener('click', () => this.resetZoom());
    }

    handleDragOver(e) {
        e.preventDefault();
        this.fileUploadArea.classList.add('dragover');
    }

    handleDragLeave(e) {
        e.preventDefault();
        if (!this.fileUploadArea.contains(e.relatedTarget)) {
            this.fileUploadArea.classList.remove('dragover');
        }
    }

    handleDrop(e) {
        e.preventDefault();
        this.fileUploadArea.classList.remove('dragover');
        
        const files = Array.from(e.dataTransfer.files);
        this.processFiles(files);
    }

    handleFileSelect(e) {
        const files = Array.from(e.target.files);
        this.processFiles(files);
    }

    processFiles(files) {
        const validFiles = files.filter(file => this.isValidFile(file));
        
        if (validFiles.length === 0) {
            this.updateStatus('Error: No se seleccionaron archivos válidos', 'error');
            return;
        }

        validFiles.forEach(file => {
            if (!this.uploadedFiles.some(f => f.name === file.name && f.size === file.size)) {
                this.uploadedFiles.push(file);
            }
        });

        this.updateFileDisplay();
        this.updateGenerateButton();
        this.updateStatus(`${this.uploadedFiles.length} archivo(s) cargado(s)`, 'success');
    }

    isValidFile(file) {
        const validTypes = [
            'application/pdf',
            'image/jpeg', 'image/jpg', 'image/png',
            'video/mp4', 'video/avi', 'video/mov',
            'audio/mp3', 'audio/wav',
            'text/plain'
        ];
        
        return validTypes.includes(file.type) || 
               file.name.toLowerCase().match(/\.(pdf|jpg|jpeg|png|mp4|avi|mov|mp3|wav|txt)$/);
    }

    updateFileDisplay() {
        const existingFileList = this.fileUploadArea.querySelector('.uploaded-files');
        if (existingFileList) {
            existingFileList.remove();
        }

        if (this.uploadedFiles.length > 0) {
            const fileListHtml = `
                <div class="uploaded-files">
                    <h4>Archivos cargados:</h4>
                    <ul class="file-list">
                        ${this.uploadedFiles.map((file, index) => `
                            <li class="file-item">
                                <div class="file-info">
                                    <span>${this.getFileIcon(file)}</span>
                                    <span>${file.name}</span>
                                    <span class="file-size">(${this.formatFileSize(file.size)})</span>
                                </div>
                                <button class="remove-file" onclick="mindMapInterface.removeFile(${index})" title="Eliminar archivo">
                                    ×
                                </button>
                            </li>
                        `).join('')}
                    </ul>
                </div>
            `;
            this.fileUploadArea.insertAdjacentHTML('beforeend', fileListHtml);
        }
    }

    getFileIcon(file) {
        if (file.type.startsWith('image/')) return '🖼️';
        if (file.type.startsWith('video/')) return '🎥';
        if (file.type.startsWith('audio/')) return '🎵';
        if (file.type === 'application/pdf') return '📄';
        if (file.type.startsWith('text/')) return '📝';
        return '📁';
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    removeFile(index) {
        this.uploadedFiles.splice(index, 1);
        this.updateFileDisplay();
        this.updateGenerateButton();
        
        if (this.uploadedFiles.length === 0) {
            this.updateStatus('Archivos eliminados', 'info');
        } else {
            this.updateStatus(`${this.uploadedFiles.length} archivo(s) restante(s)`, 'success');
        }
    }

    handleTextInput(e) {
        this.textContent = e.target.value.trim();
        this.updateGenerateButton();
        
        if (this.textContent.length > 0) {
            this.updateStatus(`${this.textContent.length} caracteres ingresados`, 'info');
        } else if (this.uploadedFiles.length === 0) {
            this.updateStatus('Listo para generar', 'ready');
        }
    }

    updateGenerateButton() {
        const hasContent = this.uploadedFiles.length > 0 || this.textContent.length > 0;
        this.generateBtn.disabled = !hasContent || this.isProcessing;
    }

    async handleGenerate() {
        if (this.isProcessing) return;
        
        if (this.uploadedFiles.length === 0 && this.textContent.length === 0) {
            this.updateStatus('Error: Necesitas subir archivos o escribir texto', 'error');
            return;
        }

        this.isProcessing = true;
        this.showLoadingIndicator();

        try {
            let mindMapData;

            if (this.textContent.length > 0) {
                this.updateStatus('Analizando texto inteligentemente...', 'processing');
                mindMapData = await this.claudeProcessor.processTTextContent(this.textContent);
            } else if (this.uploadedFiles.length > 0) {
                this.updateStatus('Procesando archivo...', 'processing');
                const fileContent = await this.readFileContent(this.uploadedFiles[0]);
                mindMapData = await this.claudeProcessor.processTTextContent(fileContent);
            }

            this.renderMindMapFromClaudeData(mindMapData);
            this.saveMindMap(mindMapData);
            this.updateStatus('¡Mapa mental generado exitosamente!', 'success');

        } catch (error) {
            console.error('Error generating mind map:', error);
            this.updateStatus(`Error: ${error.message}`, 'error');
        } finally {
            this.hideLoadingIndicator();
            this.isProcessing = false;
            this.updateGenerateButton();
        }
    }

    async readFileContent(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(new Error('Failed to read file'));
            
            if (file.type.startsWith('text/')) {
                reader.readAsText(file);
            } else {
                resolve(`Contenido del archivo: ${file.name}\nTipo: ${file.type}\nTamaño: ${this.formatFileSize(file.size)}`);
            }
        });
    }

    showLoadingIndicator() {
        this.generateBtn.disabled = true;
        this.generateBtn.innerHTML = `
            <span class="loading-spinner"></span>
            <span>Analizando...</span>
        `;
        
        if (!document.querySelector('#loading-styles')) {
            const style = document.createElement('style');
            style.id = 'loading-styles';
            style.textContent = `
                .loading-spinner {
                    display: inline-block;
                    width: 16px;
                    height: 16px;
                    border: 2px solid rgba(255,255,255,.3);
                    border-radius: 50%;
                    border-top-color: #fff;
                    animation: spin 1s ease-in-out infinite;
                    margin-right: 8px;
                }
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `;
            document.head.appendChild(style);
        }
    }

    hideLoadingIndicator() {
        this.generateBtn.innerHTML = '<span class="btn-icon">🧠</span>Generar Mapa Mental';
    }

    renderMindMapFromClaudeData(mindMapData) {
        if (!mindMapData || !mindMapData.nodes) {
            throw new Error('Invalid mind map data received');
        }

        // Limpiar contenido previo
        this.previewContainer.innerHTML = '';
        this.connectionManager.clearAllConnections();

        // Renderizar nodos
        mindMapData.nodes.forEach((node, index) => {
            const nodeElement = document.createElement('div');
            nodeElement.className = `mindmap-node ${node.level === 0 ? 'central' : 'level-' + node.level}`;
            nodeElement.setAttribute('data-node-id', node.id);
            nodeElement.textContent = node.text;
            nodeElement.style.left = node.x + '%';
            nodeElement.style.top = node.y + '%';
            nodeElement.style.transform = 'translate(-50%, -50%)';
            
            if (node.color && node.level > 0) {
                nodeElement.style.borderColor = node.color;
                nodeElement.style.borderWidth = '3px';
            }
            
            this.previewContainer.appendChild(nodeElement);

            // Animación de aparición escalonada
            setTimeout(() => {
                nodeElement.style.opacity = '0';
                nodeElement.style.transform += ' scale(0.8)';
                nodeElement.style.transition = 'all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
                
                setTimeout(() => {
                    nodeElement.style.opacity = '1';
                    nodeElement.style.transform = nodeElement.style.transform.replace('scale(0.8)', 'scale(1)');
                }, 50);
            }, index * 150);
        });

        // Crear conexiones dinámicas
        setTimeout(() => {
            mindMapData.connections.forEach((conn, index) => {
                const connection = this.connectionManager.createConnection(
                    conn.from, 
                    conn.to, 
                    conn.type || 'main'
                );
                
                // Actualizar conexiones después de un breve delay
                setTimeout(() => {
                    this.connectionManager.updateAllConnections();
                    // Animar conexiones
                    setTimeout(() => {
                        const path = connection.element;
                        if (path) {
                            const length = path.getTotalLength ? path.getTotalLength() : 100;
                            path.style.strokeDasharray = `${length} ${length}`;
                            path.style.strokeDashoffset = length;
                            path.style.transition = 'stroke-dashoffset 1s ease-out';
                            
                            setTimeout(() => {
                                path.style.strokeDashoffset = '0';
                            }, index * 200);
                        }
                    }, 500);
                }, 100);
            });
        }, 800);
    }

    saveMindMap(mindMapData) {
        const timestamp = new Date().toISOString();
        const mindMapEntry = {
            id: `mindmap_${Date.now()}`,
            timestamp,
            data: mindMapData,
            source: this.textContent ? 'text' : 'file',
            preview: mindMapData.central_topic || 'Mapa Mental'
        };

        this.savedMindMaps.push(mindMapEntry);
        
        if (this.savedMindMaps.length > 10) {
            this.savedMindMaps = this.savedMindMaps.slice(-10);
        }

        try {
            localStorage.setItem('mindMaps', JSON.stringify(this.savedMindMaps));
        } catch (error) {
            console.warn('Failed to save to localStorage:', error);
        }
    }

    loadSavedMindMaps() {
        try {
            const saved = localStorage.getItem('mindMaps');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.warn('Failed to load saved mind maps:', error);
            return [];
        }
    }

    handleClear() {
        this.uploadedFiles = [];
        this.textContent = '';
        this.textInput.value = '';
        this.fileInput.value = '';
        
        const existingFileList = this.fileUploadArea.querySelector('.uploaded-files');
        if (existingFileList) {
            existingFileList.remove();
        }
        
        this.previewContainer.innerHTML = `
            <div class="placeholder">
                <div class="placeholder-icon">🎯</div>
                <p>Tu mapa mental aparecerá aquí</p>
                <p class="placeholder-subtitle">Sube un archivo o escribe texto para comenzar</p>
            </div>
        `;
        
        this.connectionManager.clearAllConnections();
        this.updateGenerateButton();
        this.updateStatus('Todo limpiado, listo para comenzar', 'ready');
    }

    adjustZoom(delta) {
        this.zoomLevel = Math.max(0.5, Math.min(2, this.zoomLevel + delta));
        this.applyZoom();
    }

    resetZoom() {
        this.zoomLevel = 1;
        this.applyZoom();
    }

    applyZoom() {
        const nodes = this.previewContainer.querySelectorAll('.mindmap-node');
        nodes.forEach(node => {
            const currentTransform = node.style.transform || '';
            const baseTransform = currentTransform.replace(/scale\([^)]*\)/, '').trim();
            node.style.transform = `${baseTransform} scale(${this.zoomLevel})`.trim();
        });
        
        this.connectionManager.updateAllConnections();
    }

    updateStatus(message, type = 'info') {
        const statusText = this.statusInfo.querySelector('.status-text');
        const statusDot = this.statusInfo.querySelector('.status-dot');
        
        if (statusText) statusText.textContent = message;
        
        if (statusDot) {
            statusDot.className = 'status-dot';
            switch (type) {
                case 'error':
                    statusDot.style.background = '#ef4444';
                    break;
                case 'success':
                    statusDot.style.background = '#10b981';
                    break;
                case 'processing':
                    statusDot.style.background = '#f59e0b';
                    break;
                case 'ready':
                default:
                    statusDot.style.background = '#10b981';
                    break;
            }
        }
    }
}

// Añadir estilos para fullscreen
document.addEventListener('DOMContentLoaded', () => {
    const style = document.createElement('style');
    style.id = 'fullscreen-styles';
    style.textContent = `
        .fullscreen-btn {
            font-size: 16px;
        }
        
        .fullscreen-editor {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: #f8fafc;
            z-index: 10000;
            display: flex;
            flex-direction: column;
        }

        .fullscreen-header {
            background: white;
            padding: 15px 25px;
            border-bottom: 1px solid #e2e8f0;
            display: flex;
            justify-content: space-between;
            align-items: center;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }

        .fullscreen-header h2 {
            margin: 0;
            color: #1e293b;
        }

        .fullscreen-content {
            flex: 1;
            position: relative;
            background: #fefefe;
            overflow: hidden;
        }

        .mindmap-container-full {
            width: 100%;
            height: 100%;
            position: relative;
            transition: transform 0.3s ease;
        }

        .fullscreen-zoom-controls {
            position: absolute;
            bottom: 20px;
            right: 20px;
            background: white;
            border-radius: 25px;
            padding: 10px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .zoom-btn {
            width: 35px;
            height: 35px;
            border: none;
            border-radius: 50%;
            background: #f8fafc;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 600;
            transition: all 0.2s ease;
        }

        .zoom-btn:hover {
            background: #e2e8f0;
            transform: translateY(-1px);
        }

        .zoom-level {
            font-weight: 600;
            color: #64748b;
            min-width: 45px;
            text-align: center;
        }

        .btn-danger {
            padding: 8px 16px;
            border: 1px solid #ef4444;
            border-radius: 6px;
            background: #ef4444;
            color: white;
            cursor: pointer;
            font-size: 14px;
            transition: all 0.2s ease;
        }

        .btn-danger:hover {
            background: #dc2626;
        }

        .fullscreen-placeholder {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            text-align: center;
            color: #94a3b8;
        }

        .fullscreen-placeholder .placeholder-icon {
            font-size: 4rem;
            margin-bottom: 15px;
            opacity: 0.7;
        }
    `;
    document.head.appendChild(style);
});

// Inicializar cuando la página esté cargada
let mindMapInterface;

document.addEventListener('DOMContentLoaded', function() {
    mindMapInterface = new MindMapInterface();
    console.log('MindMap Interface initialized successfully with intelligent analysis');
});