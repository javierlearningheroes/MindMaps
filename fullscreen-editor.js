class FullscreenEditor {
    constructor(mindMapInterface) {
        this.mindMapInterface = mindMapInterface;
        this.isFullscreen = false;
        this.fullscreenContainer = null;
        this.originalContainer = null;
        this.nodeManager = null;
        this.connectionManager = null;
        this.toolbar = null;
        
        this.setupFullscreenButton();
    }

    setupFullscreenButton() {
        const previewHeader = document.querySelector('.preview-header');
        if (!previewHeader) return;

        const fullscreenBtn = document.createElement('button');
        fullscreenBtn.className = 'control-btn fullscreen-btn';
        fullscreenBtn.innerHTML = '⛶';
        fullscreenBtn.title = 'Modo Fullscreen';
        fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());

        const controls = previewHeader.querySelector('.preview-controls');
        if (controls) {
            controls.insertBefore(fullscreenBtn, controls.firstChild);
        }
    }

    toggleFullscreen() {
        if (this.isFullscreen) {
            this.exitFullscreen();
        } else {
            this.enterFullscreen();
        }
    }

    enterFullscreen() {
        if (this.isFullscreen) return;

        // Crear contenedor fullscreen
        this.createFullscreenContainer();
        
        // Transferir el contenido del mapa mental
        this.transferMindMapContent();
        
        // Crear toolbar de edición
        this.createEditingToolbar();
        
        // Inicializar managers para fullscreen
        this.initializeFullscreenManagers();
        
        this.isFullscreen = true;
        document.body.style.overflow = 'hidden';
    }

    createFullscreenContainer() {
        this.fullscreenContainer = document.createElement('div');
        this.fullscreenContainer.className = 'fullscreen-editor';
        this.fullscreenContainer.innerHTML = `
            <div class="fullscreen-header">
                <h2>Editor de Mapa Mental</h2>
                <div class="fullscreen-controls">
                    <button class="btn-secondary" id="exportBtn">📤 Exportar</button>
                    <button class="btn-secondary" id="saveBtn">💾 Guardar</button>
                    <button class="btn-danger" id="closeFullscreenBtn">✕ Cerrar</button>
                </div>
            </div>
            <div class="fullscreen-body">
                <div class="fullscreen-sidebar">
                    <div class="sidebar-section">
                        <h3>🎨 Estilo</h3>
                        <div class="style-controls">
                            <label>Tema:</label>
                            <select id="themeSelect">
                                <option value="default">Por defecto</option>
                                <option value="modern">Moderno</option>
                                <option value="colorful">Colorido</option>
                                <option value="minimal">Minimalista</option>
                            </select>
                        </div>
                        <div class="style-controls">
                            <label>Tamaño de nodos:</label>
                            <input type="range" id="nodeSizeRange" min="0.7" max="1.5" step="0.1" value="1">
                        </div>
                        <div class="style-controls">
                            <label>Grosor de líneas:</label>
                            <input type="range" id="lineThicknessRange" min="1" max="5" step="0.5" value="2">
                        </div>
                    </div>
                    
                    <div class="sidebar-section">
                        <h3>🔧 Herramientas</h3>
                        <div class="tool-buttons">
                            <button class="tool-btn" id="addNodeBtn">➕ Añadir Nodo</button>
                            <button class="tool-btn" id="autoLayoutBtn">🔄 Auto Layout</button>
                            <button class="tool-btn" id="centerViewBtn">🎯 Centrar Vista</button>
                            <button class="tool-btn" id="fitToViewBtn">📐 Ajustar Vista</button>
                        </div>
                    </div>
                    
                    <div class="sidebar-section">
                        <h3>📊 Estadísticas</h3>
                        <div class="stats">
                            <div class="stat-item">
                                <span class="stat-label">Nodos:</span>
                                <span class="stat-value" id="nodeCount">0</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">Conexiones:</span>
                                <span class="stat-value" id="connectionCount">0</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">Niveles:</span>
                                <span class="stat-value" id="levelCount">0</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="fullscreen-content">
                    <div class="mindmap-container" id="fullscreenMindmapContainer">
                        <div class="fullscreen-placeholder">
                            <div class="placeholder-icon">🧠</div>
                            <p>Tu mapa mental aparecerá aquí</p>
                        </div>
                    </div>
                    
                    <div class="fullscreen-zoom-controls">
                        <button class="zoom-btn" id="fullscreenZoomOut">-</button>
                        <span class="zoom-level" id="fullscreenZoomLevel">100%</span>
                        <button class="zoom-btn" id="fullscreenZoomIn">+</button>
                        <button class="zoom-btn" id="fullscreenZoomReset">⌂</button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(this.fullscreenContainer);
        this.attachFullscreenEvents();
    }

    transferMindMapContent() {
        const originalPreview = this.mindMapInterface.previewContainer;
        const fullscreenContainer = this.fullscreenContainer.querySelector('#fullscreenMindmapContainer');
        
        // Clonar todos los nodos y conexiones
        const nodes = originalPreview.querySelectorAll('.mindmap-node');
        const connections = originalPreview.querySelectorAll('.connection-svg');
        
        // Limpiar placeholder
        fullscreenContainer.innerHTML = '';
        
        // Transferir nodos
        nodes.forEach(node => {
            const clonedNode = node.cloneNode(true);
            fullscreenContainer.appendChild(clonedNode);
        });
        
        // Transferir conexiones SVG
        connections.forEach(svg => {
            const clonedSvg = svg.cloneNode(true);
            fullscreenContainer.appendChild(clonedSvg);
        });

        this.originalContainer = originalPreview;
    }

    createEditingToolbar() {
        // El toolbar ya está incluido en la estructura del sidebar
        this.toolbar = this.fullscreenContainer.querySelector('.fullscreen-sidebar');
    }

    initializeFullscreenManagers() {
        const container = this.fullscreenContainer.querySelector('#fullscreenMindmapContainer');
        
        // Crear nuevos managers para el modo fullscreen
        this.connectionManager = new ConnectionManager(container);
        this.nodeManager = new NodeManager(container, this.connectionManager);
        
        // Recrear nodos con funcionalidad completa
        this.recreateInteractiveNodes();
        
        this.updateStatistics();
    }

    recreateInteractiveNodes() {
        const container = this.fullscreenContainer.querySelector('#fullscreenMindmapContainer');
        const existingNodes = container.querySelectorAll('.mindmap-node');
        
        // Recopilar datos de nodos existentes
        const nodeData = [];
        existingNodes.forEach(node => {
            const rect = node.getBoundingClientRect();
            const containerRect = container.getBoundingClientRect();
            
            nodeData.push({
                id: node.getAttribute('data-node-id') || `node_${Date.now()}_${Math.random()}`,
                text: node.querySelector('.node-text')?.textContent || node.textContent,
                level: parseInt(node.getAttribute('data-level')) || 1,
                x: ((rect.left - containerRect.left + rect.width / 2) / containerRect.width) * 100,
                y: ((rect.top - containerRect.top + rect.height / 2) / containerRect.height) * 100,
                color: node.style.borderColor || null
            });
        });

        // Limpiar contenedor
        container.innerHTML = '';
        
        // Recrear nodos con funcionalidad completa
        nodeData.forEach(data => {
            this.nodeManager.createNode(data);
        });

        // Recrear conexiones
        this.recreateConnections(nodeData);
    }

    recreateConnections(nodeData) {
        const centralNode = nodeData.find(n => n.level === 0);
        if (!centralNode) return;

        // Crear conexiones desde el nodo central a todos los demás
        nodeData.forEach(node => {
            if (node.level > 0) {
                const connection = this.connectionManager.createConnection(
                    centralNode.id, 
                    node.id, 
                    node.level === 1 ? 'main' : 'secondary'
                );
                
                setTimeout(() => {
                    this.connectionManager.updateAllConnections();
                    this.connectionManager.animateConnection(connection.id, 800);
                }, 100);
            }
        });
    }

    attachFullscreenEvents() {
        // Botón cerrar
        const closeBtn = this.fullscreenContainer.querySelector('#closeFullscreenBtn');
        closeBtn.addEventListener('click', () => this.exitFullscreen());

        // Controles de zoom
        const zoomIn = this.fullscreenContainer.querySelector('#fullscreenZoomIn');
        const zoomOut = this.fullscreenContainer.querySelector('#fullscreenZoomOut');
        const zoomReset = this.fullscreenContainer.querySelector('#fullscreenZoomReset');
        
        zoomIn.addEventListener('click', () => this.adjustFullscreenZoom(0.1));
        zoomOut.addEventListener('click', () => this.adjustFullscreenZoom(-0.1));
        zoomReset.addEventListener('click', () => this.resetFullscreenZoom());

        // Herramientas
        const addNodeBtn = this.fullscreenContainer.querySelector('#addNodeBtn');
        const autoLayoutBtn = this.fullscreenContainer.querySelector('#autoLayoutBtn');
        const centerViewBtn = this.fullscreenContainer.querySelector('#centerViewBtn');
        const fitToViewBtn = this.fullscreenContainer.querySelector('#fitToViewBtn');
        
        addNodeBtn.addEventListener('click', () => this.addNewNode());
        autoLayoutBtn.addEventListener('click', () => this.applyAutoLayout());
        centerViewBtn.addEventListener('click', () => this.centerView());
        fitToViewBtn.addEventListener('click', () => this.fitToView());

        // Controles de estilo
        const themeSelect = this.fullscreenContainer.querySelector('#themeSelect');
        const nodeSizeRange = this.fullscreenContainer.querySelector('#nodeSizeRange');
        const lineThicknessRange = this.fullscreenContainer.querySelector('#lineThicknessRange');
        
        themeSelect.addEventListener('change', (e) => this.applyTheme(e.target.value));
        nodeSizeRange.addEventListener('input', (e) => this.adjustNodeSize(e.target.value));
        lineThicknessRange.addEventListener('input', (e) => this.adjustLineThickness(e.target.value));

        // Exportar y guardar
        const exportBtn = this.fullscreenContainer.querySelector('#exportBtn');
        const saveBtn = this.fullscreenContainer.querySelector('#saveBtn');
        
        exportBtn.addEventListener('click', () => this.exportMindMap());
        saveBtn.addEventListener('click', () => this.saveMindMap());

        // Escape key para cerrar
        document.addEventListener('keydown', this.handleKeyDown.bind(this));
    }

    handleKeyDown(e) {
        if (!this.isFullscreen) return;
        
        if (e.key === 'Escape') {
            this.exitFullscreen();
        }
    }

    adjustFullscreenZoom(delta) {
        // Implementar zoom para fullscreen
        const container = this.fullscreenContainer.querySelector('#fullscreenMindmapContainer');
        const currentScale = container.style.transform ? 
            parseFloat(container.style.transform.match(/scale\(([^)]+)\)/)?.[1] || 1) : 1;
        
        const newScale = Math.max(0.3, Math.min(3, currentScale + delta));
        container.style.transform = `scale(${newScale})`;
        container.style.transformOrigin = 'center center';
        
        // Actualizar display del zoom
        const zoomDisplay = this.fullscreenContainer.querySelector('#fullscreenZoomLevel');
        zoomDisplay.textContent = Math.round(newScale * 100) + '%';
    }

    resetFullscreenZoom() {
        const container = this.fullscreenContainer.querySelector('#fullscreenMindmapContainer');
        container.style.transform = 'scale(1)';
        
        const zoomDisplay = this.fullscreenContainer.querySelector('#fullscreenZoomLevel');
        zoomDisplay.textContent = '100%';
    }

    addNewNode() {
        if (!this.nodeManager) return;
        
        const newNodeData = {
            id: `node_${Date.now()}`,
            text: 'Nuevo nodo',
            level: 1,
            x: 50 + Math.random() * 20 - 10,
            y: 50 + Math.random() * 20 - 10,
            color: '#0ea5e9'
        };
        
        this.nodeManager.createNode(newNodeData);
        
        // Crear conexión al nodo central
        const centralNode = this.nodeManager.getNode('central');
        if (centralNode) {
            const connection = this.connectionManager.createConnection('central', newNodeData.id, 'main');
            setTimeout(() => {
                this.connectionManager.updateAllConnections();
                this.connectionManager.animateConnection(connection.id);
            }, 100);
        }
        
        this.updateStatistics();
    }

    applyAutoLayout() {
        if (!this.nodeManager) return;
        
        const nodes = this.nodeManager.getAllNodes();
        const centralNode = nodes.find(n => n.data.level === 0);
        const otherNodes = nodes.filter(n => n.data.level > 0);
        
        if (!centralNode) return;
        
        // Posicionar nodos en círculo alrededor del centro
        otherNodes.forEach((node, index) => {
            const angle = (index * 360 / otherNodes.length) * (Math.PI / 180);
            const radius = 30;
            const x = 50 + radius * Math.cos(angle);
            const y = 50 + radius * Math.sin(angle);
            
            node.data.x = Math.max(10, Math.min(90, x));
            node.data.y = Math.max(10, Math.min(90, y));
            
            this.nodeManager.positionNode(node.element, node.data.x, node.data.y);
        });
        
        // Actualizar conexiones
        setTimeout(() => {
            this.connectionManager.updateAllConnections();
        }, 100);
    }

    centerView() {
        const container = this.fullscreenContainer.querySelector('#fullscreenMindmapContainer');
        container.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    fitToView() {
        // Implementar ajuste automático del zoom para mostrar todo el mapa
        this.resetFullscreenZoom();
        setTimeout(() => this.centerView(), 300);
    }

    applyTheme(theme) {
        const container = this.fullscreenContainer.querySelector('#fullscreenMindmapContainer');
        
        // Remover temas anteriores
        container.classList.remove('theme-default', 'theme-modern', 'theme-colorful', 'theme-minimal');
        
        // Añadir nuevo tema
        container.classList.add(`theme-${theme}`);
        
        this.addThemeStyles();
    }

    adjustNodeSize(scale) {
        const nodes = this.fullscreenContainer.querySelectorAll('.mindmap-node');
        nodes.forEach(node => {
            node.style.fontSize = `${scale}em`;
            node.style.padding = `${12 * scale}px ${16 * scale}px`;
        });
    }

    adjustLineThickness(thickness) {
        const connections = this.fullscreenContainer.querySelectorAll('.connection');
        connections.forEach(connection => {
            connection.style.strokeWidth = thickness;
        });
    }

    updateStatistics() {
        if (!this.nodeManager || !this.connectionManager) return;
        
        const nodeCount = this.nodeManager.getAllNodes().length;
        const connectionCount = this.connectionManager.connections.size;
        const levels = new Set(this.nodeManager.getAllNodes().map(n => n.data.level));
        
        const nodeCountEl = this.fullscreenContainer.querySelector('#nodeCount');
        const connectionCountEl = this.fullscreenContainer.querySelector('#connectionCount');
        const levelCountEl = this.fullscreenContainer.querySelector('#levelCount');
        
        if (nodeCountEl) nodeCountEl.textContent = nodeCount;
        if (connectionCountEl) connectionCountEl.textContent = connectionCount;
        if (levelCountEl) levelCountEl.textContent = levels.size;
    }

    exportMindMap() {
        if (!this.nodeManager) return;
        
        // Crear menú de exportación
        const exportMenu = document.createElement('div');
        exportMenu.className = 'export-menu';
        exportMenu.innerHTML = `
            <div class="export-menu-content">
                <h3>Exportar Mapa Mental</h3>
                <div class="export-options">
                    <button class="export-option" data-format="json">📄 JSON</button>
                    <button class="export-option" data-format="png">🖼️ PNG</button>
                    <button class="export-option" data-format="svg">🎨 SVG</button>
                </div>
                <button class="btn-secondary" id="cancelExport">Cancelar</button>
            </div>
        `;
        
        this.fullscreenContainer.appendChild(exportMenu);
        
        exportMenu.addEventListener('click', (e) => {
            const format = e.target.getAttribute('data-format');
            if (format) {
                this.performExport(format);
                exportMenu.remove();
            } else if (e.target.id === 'cancelExport') {
                exportMenu.remove();
            }
        });
    }

    performExport(format) {
        const mindMapData = {
            nodes: this.nodeManager.exportNodesData(),
            connections: Array.from(this.connectionManager.connections.values()).map(conn => ({
                from: conn.fromNodeId,
                to: conn.toNodeId,
                type: conn.type
            })),
            metadata: {
                createdAt: new Date().toISOString(),
                format: format
            }
        };

        switch (format) {
            case 'json':
                this.downloadJSON(mindMapData);
                break;
            case 'png':
                this.downloadPNG();
                break;
            case 'svg':
                this.downloadSVG();
                break;
        }
    }

    downloadJSON(data) {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        this.downloadBlob(blob, 'mindmap.json');
    }

    downloadPNG() {
        // Implementar captura de pantalla en PNG
        const container = this.fullscreenContainer.querySelector('#fullscreenMindmapContainer');
        
        html2canvas(container).then(canvas => {
            canvas.toBlob(blob => {
                this.downloadBlob(blob, 'mindmap.png');
            });
        });
    }

    downloadSVG() {
        // Implementar exportación SVG
        console.log('SVG export not implemented yet');
    }

    downloadBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }

    saveMindMap() {
        if (!this.nodeManager) return;
        
        const mindMapData = {
            nodes: this.nodeManager.exportNodesData(),
            connections: Array.from(this.connectionManager.connections.values()).map(conn => ({
                from: conn.fromNodeId,
                to: conn.toNodeId,
                type: conn.type
            })),
            metadata: {
                savedAt: new Date().toISOString()
            }
        };
        
        // Guardar en localStorage
        const saved = JSON.parse(localStorage.getItem('mindMaps') || '[]');
        saved.push({
            id: `mindmap_${Date.now()}`,
            timestamp: new Date().toISOString(),
            data: mindMapData,
            preview: 'Mapa editado en fullscreen'
        });
        
        localStorage.setItem('mindMaps', JSON.stringify(saved.slice(-10))); // Mantener solo los últimos 10
        
        // Mostrar confirmación
        this.showNotification('Mapa mental guardado exitosamente', 'success');
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : '#f59e0b'};
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            z-index: 10000;
            animation: slideIn 0.3s ease-out;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    addThemeStyles() {
        if (document.querySelector('#fullscreen-theme-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'fullscreen-theme-styles';
        style.textContent = `
            .theme-modern .mindmap-node {
                border-radius: 20px;
                box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
            }
            
            .theme-colorful .mindmap-node.level-1 { background: linear-gradient(135deg, #667eea, #764ba2); color: white; }
            .theme-colorful .mindmap-node.level-2 { background: linear-gradient(135deg, #f093fb, #f5576c); color: white; }
            .theme-colorful .mindmap-node.level-3 { background: linear-gradient(135deg, #4facfe, #00f2fe); color: white; }
            
            .theme-minimal .mindmap-node {
                background: white;
                border: 1px solid #e2e8f0;
                box-shadow: none;
            }
        `;
        document.head.appendChild(style);
    }

    exitFullscreen() {
        if (!this.isFullscreen) return;

        // Transferir cambios de vuelta al contenedor original
        this.transferChangesBack();
        
        // Remover contenedor fullscreen
        if (this.fullscreenContainer) {
            this.fullscreenContainer.remove();
            this.fullscreenContainer = null;
        }
        
        // Limpiar managers
        if (this.nodeManager) {
            this.nodeManager = null;
        }
        if (this.connectionManager) {
            this.connectionManager.destroy();
            this.connectionManager = null;
        }
        
        this.isFullscreen = false;
        document.body.style.overflow = 'auto';
        
        // Remover event listener
        document.removeEventListener('keydown', this.handleKeyDown);
    }

    transferChangesBack() {
        if (!this.nodeManager || !this.originalContainer) return;
        
        // Obtener estado actual de los nodos
        const currentNodes = this.nodeManager.exportNodesData();
        
        // Limpiar contenedor original
        this.originalContainer.innerHTML = '';
        
        // Recrear nodos en el contenedor original usando la interfaz principal
        const mindMapData = {
            nodes: currentNodes,
            connections: Array.from(this.connectionManager.connections.values()).map(conn => ({
                from: conn.fromNodeId,
                to: conn.toNodeId
            }))
        };
        
        // Usar el método de renderizado de la interfaz principal
        this.mindMapInterface.renderMindMapFromClaudeData(mindMapData);
    }

    addFullscreenStyles() {
        if (document.querySelector('#fullscreen-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'fullscreen-styles';
        style.textContent = `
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

            .fullscreen-controls {
                display: flex;
                gap: 10px;
            }

            .fullscreen-body {
                flex: 1;
                display: flex;
                overflow: hidden;
            }

            .fullscreen-sidebar {
                width: 300px;
                background: white;
                border-right: 1px solid #e2e8f0;
                padding: 20px;
                overflow-y: auto;
            }

            .fullscreen-content {
                flex: 1;
                position: relative;
                background: #fefefe;
                overflow: hidden;
            }

            .mindmap-container {
                width: 100%;
                height: 100%;
                position: relative;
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

            .sidebar-section {
                margin-bottom: 25px;
            }

            .sidebar-section h3 {
                margin: 0 0 15px 0;
                color: #1e293b;
                font-size: 1.1rem;
                border-bottom: 2px solid #f1f5f9;
                padding-bottom: 8px;
            }

            .style-controls {
                margin-bottom: 15px;
            }

            .style-controls label {
                display: block;
                margin-bottom: 5px;
                font-weight: 500;
                color: #475569;
            }

            .style-controls select,
            .style-controls input {
                width: 100%;
                padding: 8px;
                border: 1px solid #d1d5db;
                border-radius: 6px;
                font-size: 14px;
            }

            .tool-buttons {
                display: flex;
                flex-direction: column;
                gap: 8px;
            }

            .tool-btn {
                padding: 10px 15px;
                border: 1px solid #d1d5db;
                border-radius: 6px;
                background: white;
                cursor: pointer;
                text-align: left;
                font-size: 14px;
                transition: all 0.2s ease;
            }

            .tool-btn:hover {
                background: #f8fafc;
                border-color: #667eea;
            }

            .stats {
                display: flex;
                flex-direction: column;
                gap: 8px;
            }

            .stat-item {
                display: flex;
                justify-content: space-between;
                padding: 8px;
                background: #f8fafc;
                border-radius: 6px;
            }

            .stat-label {
                font-weight: 500;
                color: #475569;
            }

            .stat-value {
                font-weight: 600;
                color: #1e293b;
            }

            .btn-secondary {
                padding: 8px 16px;
                border: 1px solid #d1d5db;
                border-radius: 6px;
                background: white;
                cursor: pointer;
                font-size: 14px;
                transition: all 0.2s ease;
            }

            .btn-secondary:hover {
                background: #f8fafc;
                border-color: #667eea;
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

            .export-menu {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 20000;
            }

            .export-menu-content {
                background: white;
                padding: 30px;
                border-radius: 12px;
                min-width: 300px;
                text-align: center;
            }

            .export-options {
                display: flex;
                gap: 15px;
                margin: 20px 0;
                justify-content: center;
            }

            .export-option {
                padding: 15px 20px;
                border: 2px solid #e2e8f0;
                border-radius: 8px;
                background: white;
                cursor: pointer;
                transition: all 0.2s ease;
                min-width: 80px;
            }

            .export-option:hover {
                border-color: #667eea;
                background: #f0f9ff;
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

            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Añadir estilos al cargar
document.addEventListener('DOMContentLoaded', () => {
    const fullscreenEditor = {
        addFullscreenStyles() {
            if (document.querySelector('#fullscreen-styles')) return;
            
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

                .fullscreen-controls {
                    display: flex;
                    gap: 10px;
                }

                .fullscreen-body {
                    flex: 1;
                    display: flex;
                    overflow: hidden;
                }

                .fullscreen-sidebar {
                    width: 300px;
                    background: white;
                    border-right: 1px solid #e2e8f0;
                    padding: 20px;
                    overflow-y: auto;
                }

                .fullscreen-content {
                    flex: 1;
                    position: relative;
                    background: #fefefe;
                    overflow: hidden;
                }

                .mindmap-container {
                    width: 100%;
                    height: 100%;
                    position: relative;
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

                .sidebar-section {
                    margin-bottom: 25px;
                }

                .sidebar-section h3 {
                    margin: 0 0 15px 0;
                    color: #1e293b;
                    font-size: 1.1rem;
                    border-bottom: 2px solid #f1f5f9;
                    padding-bottom: 8px;
                }

                .style-controls {
                    margin-bottom: 15px;
                }

                .style-controls label {
                    display: block;
                    margin-bottom: 5px;
                    font-weight: 500;
                    color: #475569;
                }

                .style-controls select,
                .style-controls input {
                    width: 100%;
                    padding: 8px;
                    border: 1px solid #d1d5db;
                    border-radius: 6px;
                    font-size: 14px;
                }

                .tool-buttons {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }

                .tool-btn {
                    padding: 10px 15px;
                    border: 1px solid #d1d5db;
                    border-radius: 6px;
                    background: white;
                    cursor: pointer;
                    text-align: left;
                    font-size: 14px;
                    transition: all 0.2s ease;
                }

                .tool-btn:hover {
                    background: #f8fafc;
                    border-color: #667eea;
                }

                .stats {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }

                .stat-item {
                    display: flex;
                    justify-content: space-between;
                    padding: 8px;
                    background: #f8fafc;
                    border-radius: 6px;
                }

                .stat-label {
                    font-weight: 500;
                    color: #475569;
                }

                .stat-value {
                    font-weight: 600;
                    color: #1e293b;
                }

                .btn-secondary {
                    padding: 8px 16px;
                    border: 1px solid #d1d5db;
                    border-radius: 6px;
                    background: white;
                    cursor: pointer;
                    font-size: 14px;
                    transition: all 0.2s ease;
                }

                .btn-secondary:hover {
                    background: #f8fafc;
                    border-color: #667eea;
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

                .export-menu {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.5);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 20000;
                }

                .export-menu-content {
                    background: white;
                    padding: 30px;
                    border-radius: 12px;
                    min-width: 300px;
                    text-align: center;
                }

                .export-options {
                    display: flex;
                    gap: 15px;
                    margin: 20px 0;
                    justify-content: center;
                }

                .export-option {
                    padding: 15px 20px;
                    border: 2px solid #e2e8f0;
                    border-radius: 8px;
                    background: white;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    min-width: 80px;
                }

                .export-option:hover {
                    border-color: #667eea;
                    background: #f0f9ff;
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

                @keyframes slideIn {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    };
    
    fullscreenEditor.addFullscreenStyles();
});

export default FullscreenEditor;