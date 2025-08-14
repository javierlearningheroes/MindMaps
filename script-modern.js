import HorizontalMindMapProcessor from './horizontal-mindmap-processor.js';

class ModernMindMapInterface {
    constructor() {
        this.uploadedFiles = [];
        this.textContent = '';
        this.currentState = 'input'; // input, processing, mindmap
        this.zoomLevel = 1;
        this.mindmapData = null;
        
        this.claudeProcessor = new HorizontalMindMapProcessor();
        
        this.initializeElements();
        this.attachEventListeners();
        this.updateInterface();
    }

    initializeElements() {
        // Interfaces
        this.inputInterface = document.getElementById('inputInterface');
        this.processingInterface = document.getElementById('processingInterface');
        this.mindmapInterface = document.getElementById('mindmapInterface');
        
        // Input elements
        this.fileUploadArea = document.getElementById('fileUploadArea');
        this.fileInput = document.getElementById('fileInput');
        this.textInput = document.getElementById('textInput');
        this.attachBtn = document.getElementById('attachBtn');
        this.generateBtn = document.getElementById('generateBtn');
        this.clearBtn = document.getElementById('clearBtn');
        
        // Mindmap elements
        this.previewContainer = document.getElementById('previewContainer');
        this.mindmapTitle = document.getElementById('mindmapTitle');
        this.zoomInBtn = document.getElementById('zoomIn');
        this.zoomOutBtn = document.getElementById('zoomOut');
        this.resetZoomBtn = document.getElementById('resetZoom');
        this.exportBtn = document.getElementById('exportBtn');
        this.newMindmapBtn = document.getElementById('newMindmapBtn');
        
        // Status elements
        this.statusInfo = document.getElementById('statusInfo');
        this.statusDetails = document.getElementById('statusDetails');
        
        // Quick action buttons
        this.quickActionBtns = document.querySelectorAll('.quick-action-btn');
    }

    attachEventListeners() {
        // File upload events
        this.fileUploadArea.addEventListener('click', () => this.fileInput.click());
        this.fileUploadArea.addEventListener('dragover', this.handleDragOver.bind(this));
        this.fileUploadArea.addEventListener('dragleave', this.handleDragLeave.bind(this));
        this.fileUploadArea.addEventListener('drop', this.handleDrop.bind(this));
        this.fileInput.addEventListener('change', this.handleFileSelect.bind(this));
        
        // Text input events
        this.textInput.addEventListener('input', this.handleTextInput.bind(this));
        this.textInput.addEventListener('keydown', this.handleTextareaKeydown.bind(this));
        
        // Action button events
        this.attachBtn.addEventListener('click', () => this.fileInput.click());
        this.generateBtn.addEventListener('click', this.handleGenerate.bind(this));
        this.clearBtn.addEventListener('click', this.handleClear.bind(this));
        
        // Mindmap control events
        this.zoomInBtn?.addEventListener('click', () => this.adjustZoom(0.1));
        this.zoomOutBtn?.addEventListener('click', () => this.adjustZoom(-0.1));
        this.resetZoomBtn?.addEventListener('click', () => this.resetZoom());
        this.exportBtn?.addEventListener('click', this.handleExport.bind(this));
        this.newMindmapBtn?.addEventListener('click', this.handleNewMindmap.bind(this));
        
        // Quick action events
        this.quickActionBtns.forEach(btn => {
            btn.addEventListener('click', this.handleQuickAction.bind(this));
        });
        
        // Auto-resize textarea
        this.setupAutoResize();
    }

    setupAutoResize() {
        const adjustHeight = () => {
            this.textInput.style.height = 'auto';
            this.textInput.style.height = Math.min(this.textInput.scrollHeight, 300) + 'px';
        };
        
        this.textInput.addEventListener('input', adjustHeight);
        window.addEventListener('resize', adjustHeight);
    }

    handleTextareaKeydown(e) {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            if (this.textContent.trim()) {
                this.handleGenerate();
            }
        }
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
            this.updateStatus('No se seleccionaron archivos válidos', 'error');
            return;
        }

        validFiles.forEach(file => {
            if (!this.uploadedFiles.some(f => f.name === file.name && f.size === file.size)) {
                this.uploadedFiles.push(file);
            }
        });

        this.updateFileDisplay();
        this.updateInterface();
        this.updateStatus(`${this.uploadedFiles.length} archivo(s) cargado(s)`, 'success');
    }

    isValidFile(file) {
        const validTypes = [
            'application/pdf',
            'image/jpeg', 'image/jpg', 'image/png',
            'video/mp4', 'video/avi', 'video/mov',
            'audio/mp3', 'audio/wav'
        ];
        
        return validTypes.includes(file.type) || 
               file.name.toLowerCase().match(/\.(pdf|jpg|jpeg|png|mp4|avi|mov|mp3|wav)$/);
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
                                <button class="remove-file" onclick="modernMindMapInterface.removeFile(${index})" title="Eliminar archivo">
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
        this.updateInterface();
        
        if (this.uploadedFiles.length === 0) {
            this.updateStatus('Archivos eliminados', 'info');
        } else {
            this.updateStatus(`${this.uploadedFiles.length} archivo(s) restante(s)`, 'success');
        }
    }

    handleTextInput(e) {
        this.textContent = e.target.value.trim();
        this.updateInterface();
        
        if (this.textContent.length > 0) {
            this.updateStatus(`${this.textContent.length} caracteres ingresados`, 'info');
        } else if (this.uploadedFiles.length === 0) {
            this.updateStatus('Listo para generar', 'ready');
        }
    }

    handleQuickAction(e) {
        const template = e.currentTarget.dataset.template;
        const templates = {
            meeting: "Puntos principales de la reunión:\n\n• \n• \n• \n\nAcciones a seguir:\n\n• \n• \n• ",
            brainstorm: "Tema central: \n\nIdeas principales:\n\n• \n• \n• \n\nIdeas relacionadas:\n\n• \n• \n• ",
            study: "Concepto principal: \n\nDefiniciones clave:\n\n• \n• \n• \n\nEjemplos:\n\n• \n• \n• ",
            project: "Objetivo del proyecto: \n\nFases principales:\n\n1. \n2. \n3. \n\nRecursos necesarios:\n\n• \n• \n• "
        };
        
        if (templates[template]) {
            this.textInput.value = templates[template];
            this.textContent = templates[template];
            this.updateInterface();
            this.textInput.focus();
        }
    }

    async handleGenerate() {
        if (this.uploadedFiles.length === 0 && this.textContent.length === 0) {
            this.updateStatus('Necesitas subir archivos o escribir texto', 'error');
            return;
        }

        this.setState('processing');
        this.updateStatus('Generando mapa mental...', 'processing');
        
        try {
            // Start processing animation
            this.startProcessingAnimation();
            
            let mindmapData;
            
            if (this.uploadedFiles.length > 0) {
                // Process files with Claude
                mindmapData = await this.claudeProcessor.processFileContent(this.uploadedFiles[0]);
            } else {
                // Process text with Claude
                mindmapData = await this.claudeProcessor.processTTextContent(this.textContent);
            }
            
            this.mindmapData = mindmapData;
            this.setState('mindmap');
            this.renderMindMap(mindmapData);
            this.updateStatus('Mapa mental generado exitosamente', 'success');
            
        } catch (error) {
            console.error('Error generating mindmap:', error);
            this.updateStatus('Error al generar el mapa mental: ' + error.message, 'error');
            
            // Fallback to mock data for demo purposes
            setTimeout(() => {
                this.generateMockMindMap();
            }, 1000);
        }
    }

    generateMockMindMap() {
        const mockData = {
            central_topic: "Concepto Central",
            nodes: [
                { id: 'central', text: 'Concepto Central', level: 0, x: 50, y: 50 },
                { id: 'node1', text: 'Idea Principal 1', level: 1, x: 25, y: 25 },
                { id: 'node2', text: 'Idea Principal 2', level: 1, x: 75, y: 25 },
                { id: 'node3', text: 'Idea Principal 3', level: 1, x: 25, y: 75 },
                { id: 'node4', text: 'Idea Principal 4', level: 1, x: 75, y: 75 },
                { id: 'sub1', text: 'Subtema 1.1', level: 2, x: 10, y: 10 },
                { id: 'sub2', text: 'Subtema 2.1', level: 2, x: 90, y: 10 },
                { id: 'sub3', text: 'Subtema 3.1', level: 2, x: 10, y: 90 }
            ],
            connections: []
        };
        
        this.mindmapData = mockData;
        this.setState('mindmap');
        this.renderMindMap(mockData);
        this.updateStatus('Mapa mental de demostración generado', 'success');
    }

    startProcessingAnimation() {
        const steps = document.querySelectorAll('.step');
        let currentStep = 0;
        
        const animateStep = () => {
            if (currentStep < steps.length) {
                // Remove active from all steps
                steps.forEach(step => step.classList.remove('active'));
                // Add active to current step
                steps[currentStep].classList.add('active');
                currentStep++;
                setTimeout(animateStep, 1000);
            }
        };
        
        setTimeout(animateStep, 500);
    }

    renderMindMap(mindmapData) {
        this.previewContainer.innerHTML = '';
        this.mindmapTitle.textContent = mindmapData.central_topic || 'Mapa Mental';
        
        // Add horizontal layout class if applicable
        if (mindmapData.metadata && mindmapData.metadata.layout === 'horizontal') {
            this.previewContainer.classList.add('horizontal-layout');
        }
        
        if (!mindmapData.nodes || mindmapData.nodes.length === 0) {
            this.previewContainer.innerHTML = '<p style="text-align: center; color: var(--text-secondary); margin-top: 50px;">No se pudieron generar nodos para el mapa mental.</p>';
            return;
        }
        
        console.log('Rendering', mindmapData.nodes.length, 'nodes');
        
        mindmapData.nodes.forEach(node => {
            const nodeElement = document.createElement('div');
            nodeElement.className = `mindmap-node ${node.level === 0 ? 'central' : 'level-' + node.level}`;
            
            // Add horizontal class for better styling
            if (mindmapData.metadata && mindmapData.metadata.layout === 'horizontal') {
                nodeElement.classList.add('horizontal');
            }
            
            nodeElement.textContent = node.text;
            nodeElement.style.left = node.x + '%';
            nodeElement.style.top = node.y + '%';
            nodeElement.style.transform = 'translate(-50%, -50%)';
            nodeElement.dataset.nodeId = node.id;
            
            // Set custom color if provided
            if (node.color) {
                if (node.level === 0) {
                    nodeElement.style.background = `linear-gradient(135deg, ${node.color} 0%, var(--accent-secondary) 100%)`;
                } else {
                    nodeElement.style.borderColor = node.color;
                    nodeElement.style.background = `${node.color}15`; // 15 is for transparency
                }
            }
            
            this.previewContainer.appendChild(nodeElement);
        });

        this.addConnections(mindmapData.nodes, mindmapData.connections);
        this.resetZoom();
    }

    addConnections(nodes, connections) {
        if (!connections || connections.length === 0) {
            // Generate default connections from central node
            const centralNode = nodes.find(n => n.level === 0);
            if (centralNode) {
                nodes.filter(n => n.level > 0).forEach(node => {
                    this.createConnection(centralNode, node);
                });
            }
            return;
        }

        connections.forEach(conn => {
            const fromNode = nodes.find(n => n.id === conn.from);
            const toNode = nodes.find(n => n.id === conn.to);
            if (fromNode && toNode) {
                this.createConnection(fromNode, toNode);
            }
        });
    }

    createConnection(fromNode, toNode) {
        const connection = document.createElement('div');
        connection.className = 'node-connection';
        
        const containerRect = this.previewContainer.getBoundingClientRect();
        const fromX = (fromNode.x / 100) * containerRect.width;
        const fromY = (fromNode.y / 100) * containerRect.height;
        const toX = (toNode.x / 100) * containerRect.width;
        const toY = (toNode.y / 100) * containerRect.height;
        
        const deltaX = toX - fromX;
        const deltaY = toY - fromY;
        const length = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        const angle = Math.atan2(deltaY, deltaX) * 180 / Math.PI;
        
        connection.style.width = length + 'px';
        connection.style.left = fromX + 'px';
        connection.style.top = fromY + 'px';
        connection.style.transform = `rotate(${angle}deg)`;
        
        this.previewContainer.appendChild(connection);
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
        
        this.setState('input');
        this.updateInterface();
        this.updateStatus('Todo limpiado, listo para comenzar', 'ready');
    }

    handleNewMindmap() {
        this.handleClear();
    }

    handleExport() {
        if (!this.mindmapData) return;
        
        const dataStr = JSON.stringify(this.mindmapData, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = 'mindmap.json';
        link.click();
        
        this.updateStatus('Mapa mental exportado', 'success');
    }

    adjustZoom(delta) {
        this.zoomLevel = Math.max(0.3, Math.min(3, this.zoomLevel + delta));
        this.applyZoom();
    }

    resetZoom() {
        this.zoomLevel = 1;
        this.applyZoom();
    }

    applyZoom() {
        const nodes = this.previewContainer.querySelectorAll('.mindmap-node');
        const connections = this.previewContainer.querySelectorAll('.node-connection');
        
        nodes.forEach(node => {
            node.style.transform = `translate(-50%, -50%) scale(${this.zoomLevel})`;
        });
        
        connections.forEach(connection => {
            connection.style.transform = connection.style.transform.replace(/scale\([^)]*\)/, '') + ` scale(${this.zoomLevel})`;
        });
    }

    setState(newState) {
        this.currentState = newState;
        
        // Hide all interfaces
        this.inputInterface.classList.add('hidden');
        this.processingInterface.classList.add('hidden');
        this.mindmapInterface.classList.add('hidden');
        
        // Show current interface
        switch (newState) {
            case 'input':
                this.inputInterface.classList.remove('hidden');
                break;
            case 'processing':
                this.processingInterface.classList.remove('hidden');
                break;
            case 'mindmap':
                this.mindmapInterface.classList.remove('hidden');
                break;
        }
    }

    updateInterface() {
        const hasContent = this.uploadedFiles.length > 0 || this.textContent.length > 0;
        this.generateBtn.disabled = !hasContent;
        
        if (hasContent) {
            this.generateBtn.style.opacity = '1';
            this.generateBtn.style.cursor = 'pointer';
        } else {
            this.generateBtn.style.opacity = '0.5';
            this.generateBtn.style.cursor = 'not-allowed';
        }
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

// Initialize the application
const modernMindMapInterface = new ModernMindMapInterface();

// Make it globally accessible for HTML onclick handlers
window.modernMindMapInterface = modernMindMapInterface;
