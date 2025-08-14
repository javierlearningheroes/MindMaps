class NodeManager {
    constructor(container, connectionManager) {
        this.container = container;
        this.connectionManager = connectionManager;
        this.nodes = new Map();
        this.dragState = {
            isDragging: false,
            currentNode: null,
            startX: 0,
            startY: 0,
            offsetX: 0,
            offsetY: 0
        };
        this.editState = {
            isEditing: false,
            currentNode: null
        };
        
        this.initializeEventListeners();
        this.addNodeStyles();
    }

    createNode(nodeData) {
        const nodeElement = document.createElement('div');
        nodeElement.className = `mindmap-node ${nodeData.level === 0 ? 'central' : 'level-' + nodeData.level}`;
        nodeElement.setAttribute('data-node-id', nodeData.id);
        nodeElement.setAttribute('data-level', nodeData.level);
        
        // Crear estructura interna del nodo
        this.setupNodeStructure(nodeElement, nodeData);
        
        // Posicionar el nodo
        this.positionNode(nodeElement, nodeData.x, nodeData.y);
        
        // Añadir eventos específicos del nodo
        this.attachNodeEvents(nodeElement, nodeData);
        
        // Añadir al contenedor
        this.container.appendChild(nodeElement);
        
        // Guardar referencia
        this.nodes.set(nodeData.id, {
            element: nodeElement,
            data: nodeData,
            isSelected: false
        });

        // Animación de aparición
        this.animateNodeAppearance(nodeElement);
        
        return nodeElement;
    }

    setupNodeStructure(nodeElement, nodeData) {
        nodeElement.innerHTML = `
            <div class="node-content">
                <span class="node-text" data-original-text="${nodeData.text}">${nodeData.text}</span>
                <div class="node-controls" style="display: none;">
                    <button class="node-btn edit-btn" title="Editar">✏️</button>
                    <button class="node-btn delete-btn" title="Eliminar">🗑️</button>
                    <button class="node-btn color-btn" title="Color">🎨</button>
                </div>
            </div>
            <div class="node-handle"></div>
        `;

        // Aplicar color personalizado si existe
        if (nodeData.color && nodeData.level > 0) {
            nodeElement.style.borderColor = nodeData.color;
            nodeElement.style.borderWidth = '3px';
        }

        // Hacer el nodo responsive al contenido
        this.adjustNodeSize(nodeElement);
    }

    adjustNodeSize(nodeElement) {
        const textElement = nodeElement.querySelector('.node-text');
        const text = textElement.textContent;
        
        // Calcular tamaño basado en contenido
        const minWidth = 120;
        const maxWidth = 200;
        const charWidth = 8;
        const calculatedWidth = Math.min(maxWidth, Math.max(minWidth, text.length * charWidth));
        
        nodeElement.style.width = calculatedWidth + 'px';
        nodeElement.style.minHeight = '40px';
        
        // Ajustar altura si el texto es largo
        if (text.length > 20) {
            nodeElement.style.height = 'auto';
            nodeElement.style.minHeight = '60px';
        }
    }

    positionNode(nodeElement, x, y) {
        nodeElement.style.left = x + '%';
        nodeElement.style.top = y + '%';
        nodeElement.style.transform = 'translate(-50%, -50%)';
    }

    attachNodeEvents(nodeElement, nodeData) {
        const nodeContent = nodeElement.querySelector('.node-content');
        
        // Mouse events para drag & drop
        nodeElement.addEventListener('mousedown', this.handleMouseDown.bind(this));
        
        // Double click para editar
        nodeElement.addEventListener('dblclick', this.handleDoubleClick.bind(this));
        
        // Hover para mostrar controles
        nodeElement.addEventListener('mouseenter', this.handleMouseEnter.bind(this));
        nodeElement.addEventListener('mouseleave', this.handleMouseLeave.bind(this));
        
        // Click en botones de control
        const editBtn = nodeElement.querySelector('.edit-btn');
        const deleteBtn = nodeElement.querySelector('.delete-btn');
        const colorBtn = nodeElement.querySelector('.color-btn');
        
        if (editBtn) editBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.startEditing(nodeData.id);
        });
        
        if (deleteBtn) deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.deleteNode(nodeData.id);
        });
        
        if (colorBtn) colorBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.showColorPicker(nodeData.id);
        });

        // Context menu
        nodeElement.addEventListener('contextmenu', this.handleContextMenu.bind(this));
    }

    initializeEventListeners() {
        // Global mouse events para drag & drop
        document.addEventListener('mousemove', this.handleMouseMove.bind(this));
        document.addEventListener('mouseup', this.handleMouseUp.bind(this));
        
        // Prevenir selección de texto durante drag
        document.addEventListener('selectstart', (e) => {
            if (this.dragState.isDragging) {
                e.preventDefault();
            }
        });
    }

    handleMouseDown(e) {
        if (e.button !== 0) return; // Solo botón izquierdo
        
        const nodeElement = e.currentTarget;
        const nodeId = nodeElement.getAttribute('data-node-id');
        
        // No permitir drag si estamos editando
        if (this.editState.isEditing) return;
        
        this.dragState.isDragging = true;
        this.dragState.currentNode = nodeElement;
        this.dragState.startX = e.clientX;
        this.dragState.startY = e.clientY;
        
        // Calcular offset desde el centro del nodo
        const rect = nodeElement.getBoundingClientRect();
        this.dragState.offsetX = e.clientX - (rect.left + rect.width / 2);
        this.dragState.offsetY = e.clientY - (rect.top + rect.height / 2);
        
        // Añadir clase de dragging
        nodeElement.classList.add('dragging');
        document.body.style.cursor = 'grabbing';
        
        e.preventDefault();
    }

    handleMouseMove(e) {
        if (!this.dragState.isDragging || !this.dragState.currentNode) return;
        
        const containerRect = this.container.getBoundingClientRect();
        
        // Calcular nueva posición
        const x = ((e.clientX - this.dragState.offsetX - containerRect.left) / containerRect.width) * 100;
        const y = ((e.clientY - this.dragState.offsetY - containerRect.top) / containerRect.height) * 100;
        
        // Limitar dentro del contenedor
        const boundedX = Math.max(5, Math.min(95, x));
        const boundedY = Math.max(5, Math.min(95, y));
        
        // Actualizar posición
        this.positionNode(this.dragState.currentNode, boundedX, boundedY);
        
        // Actualizar conexiones
        this.connectionManager.updateAllConnections();
        
        e.preventDefault();
    }

    handleMouseUp(e) {
        if (this.dragState.isDragging) {
            const nodeElement = this.dragState.currentNode;
            if (nodeElement) {
                nodeElement.classList.remove('dragging');
            }
            
            document.body.style.cursor = 'default';
            
            // Reset drag state
            this.dragState.isDragging = false;
            this.dragState.currentNode = null;
        }
    }

    handleDoubleClick(e) {
        const nodeElement = e.currentTarget;
        const nodeId = nodeElement.getAttribute('data-node-id');
        this.startEditing(nodeId);
        e.preventDefault();
    }

    handleMouseEnter(e) {
        const nodeElement = e.currentTarget;
        const controls = nodeElement.querySelector('.node-controls');
        if (controls && !this.dragState.isDragging && !this.editState.isEditing) {
            controls.style.display = 'flex';
            nodeElement.classList.add('node-hover');
        }
    }

    handleMouseLeave(e) {
        const nodeElement = e.currentTarget;
        const controls = nodeElement.querySelector('.node-controls');
        if (controls) {
            controls.style.display = 'none';
            nodeElement.classList.remove('node-hover');
        }
    }

    handleContextMenu(e) {
        e.preventDefault();
        const nodeElement = e.currentTarget;
        const nodeId = nodeElement.getAttribute('data-node-id');
        this.showContextMenu(e.clientX, e.clientY, nodeId);
    }

    startEditing(nodeId) {
        if (this.editState.isEditing) return;
        
        const node = this.nodes.get(nodeId);
        if (!node) return;
        
        const nodeElement = node.element;
        const textElement = nodeElement.querySelector('.node-text');
        const originalText = textElement.textContent;
        
        // Crear input de edición
        const input = document.createElement('input');
        input.type = 'text';
        input.value = originalText;
        input.className = 'node-edit-input';
        input.style.cssText = `
            width: 100%;
            border: none;
            background: transparent;
            font-size: inherit;
            font-family: inherit;
            font-weight: inherit;
            color: inherit;
            text-align: center;
            outline: none;
        `;
        
        // Reemplazar texto con input
        textElement.style.display = 'none';
        textElement.parentNode.insertBefore(input, textElement);
        
        // Focus y seleccionar todo
        input.focus();
        input.select();
        
        // Estado de edición
        this.editState.isEditing = true;
        this.editState.currentNode = nodeId;
        nodeElement.classList.add('editing');
        
        // Event listeners para finalizar edición
        const finishEditing = (save = true) => {
            if (save && input.value.trim()) {
                textElement.textContent = input.value.trim();
                node.data.text = input.value.trim();
                this.adjustNodeSize(nodeElement);
            }
            
            input.remove();
            textElement.style.display = 'inline';
            nodeElement.classList.remove('editing');
            
            this.editState.isEditing = false;
            this.editState.currentNode = null;
        };
        
        input.addEventListener('blur', () => finishEditing(true));
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                finishEditing(true);
            } else if (e.key === 'Escape') {
                finishEditing(false);
            }
        });
    }

    deleteNode(nodeId) {
        if (nodeId === 'central') return; // No permitir eliminar nodo central
        
        const node = this.nodes.get(nodeId);
        if (!node) return;
        
        // Confirmar eliminación
        if (!confirm(`¿Eliminar nodo "${node.data.text}"?`)) return;
        
        // Remover conexiones
        this.connectionManager.connections.forEach((connection, connectionId) => {
            if (connection.fromNodeId === nodeId || connection.toNodeId === nodeId) {
                this.connectionManager.removeConnection(connectionId);
            }
        });
        
        // Remover elemento del DOM
        node.element.classList.add('node-deleting');
        setTimeout(() => {
            node.element.remove();
        }, 300);
        
        // Remover de la colección
        this.nodes.delete(nodeId);
    }

    showColorPicker(nodeId) {
        const node = this.nodes.get(nodeId);
        if (!node) return;
        
        const colors = [
            '#667eea', '#764ba2', '#0ea5e9', '#22c55e', 
            '#eab308', '#ef4444', '#8b5cf6', '#f59e0b',
            '#06d6a0', '#f72585', '#4cc9f0', '#7209b7'
        ];
        
        // Crear color picker
        const colorPicker = document.createElement('div');
        colorPicker.className = 'color-picker';
        colorPicker.innerHTML = colors.map(color => 
            `<div class="color-option" data-color="${color}" style="background-color: ${color}"></div>`
        ).join('');
        
        // Posicionar cerca del nodo
        const nodeRect = node.element.getBoundingClientRect();
        colorPicker.style.cssText = `
            position: fixed;
            top: ${nodeRect.bottom + 10}px;
            left: ${nodeRect.left}px;
            z-index: 1000;
            background: white;
            border-radius: 8px;
            padding: 10px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.2);
            display: flex;
            flex-wrap: wrap;
            gap: 5px;
            width: 200px;
        `;
        
        document.body.appendChild(colorPicker);
        
        // Event listeners
        colorPicker.addEventListener('click', (e) => {
            if (e.target.classList.contains('color-option')) {
                const color = e.target.getAttribute('data-color');
                this.changeNodeColor(nodeId, color);
            }
            colorPicker.remove();
        });
        
        // Remover al hacer click fuera
        setTimeout(() => {
            document.addEventListener('click', function removeColorPicker() {
                colorPicker.remove();
                document.removeEventListener('click', removeColorPicker);
            });
        }, 100);
    }

    changeNodeColor(nodeId, color) {
        const node = this.nodes.get(nodeId);
        if (!node) return;
        
        node.data.color = color;
        
        if (node.data.level === 0) {
            // Nodo central: cambiar background
            node.element.style.background = color;
        } else {
            // Otros nodos: cambiar border
            node.element.style.borderColor = color;
            node.element.style.borderWidth = '3px';
        }
    }

    showContextMenu(x, y, nodeId) {
        const node = this.nodes.get(nodeId);
        if (!node) return;
        
        const contextMenu = document.createElement('div');
        contextMenu.className = 'node-context-menu';
        contextMenu.innerHTML = `
            <div class="context-menu-item" data-action="edit">✏️ Editar</div>
            <div class="context-menu-item" data-action="color">🎨 Cambiar Color</div>
            <div class="context-menu-item" data-action="duplicate">📄 Duplicar</div>
            ${nodeId !== 'central' ? '<div class="context-menu-item delete" data-action="delete">🗑️ Eliminar</div>' : ''}
        `;
        
        contextMenu.style.cssText = `
            position: fixed;
            top: ${y}px;
            left: ${x}px;
            z-index: 1000;
            background: white;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.2);
            padding: 5px 0;
            min-width: 150px;
        `;
        
        document.body.appendChild(contextMenu);
        
        contextMenu.addEventListener('click', (e) => {
            const action = e.target.getAttribute('data-action');
            switch (action) {
                case 'edit':
                    this.startEditing(nodeId);
                    break;
                case 'color':
                    this.showColorPicker(nodeId);
                    break;
                case 'duplicate':
                    this.duplicateNode(nodeId);
                    break;
                case 'delete':
                    this.deleteNode(nodeId);
                    break;
            }
            contextMenu.remove();
        });
        
        // Remover al hacer click fuera
        setTimeout(() => {
            document.addEventListener('click', function removeContextMenu() {
                contextMenu.remove();
                document.removeEventListener('click', removeContextMenu);
            });
        }, 100);
    }

    duplicateNode(nodeId) {
        const node = this.nodes.get(nodeId);
        if (!node) return;
        
        const newNodeData = {
            ...node.data,
            id: `node_${Date.now()}`,
            text: node.data.text + ' (copia)',
            x: node.data.x + 10,
            y: node.data.y + 10
        };
        
        this.createNode(newNodeData);
    }

    animateNodeAppearance(nodeElement) {
        nodeElement.style.opacity = '0';
        nodeElement.style.transform += ' scale(0.8)';
        nodeElement.style.transition = 'all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
        
        setTimeout(() => {
            nodeElement.style.opacity = '1';
            nodeElement.style.transform = nodeElement.style.transform.replace('scale(0.8)', 'scale(1)');
        }, 100);
    }

    addNodeStyles() {
        if (document.querySelector('#node-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'node-styles';
        style.textContent = `
            .mindmap-node {
                position: absolute;
                background: white;
                border-radius: 12px;
                padding: 15px 20px;
                box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
                border: 2px solid #e2e8f0;
                cursor: grab;
                transition: all 0.3s ease;
                z-index: 10;
                user-select: none;
            }

            .mindmap-node:hover {
                transform: translate(-50%, -50%) translateY(-2px) !important;
                box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
            }

            .mindmap-node.dragging {
                cursor: grabbing;
                z-index: 20;
                transform: translate(-50%, -50%) scale(1.05) !important;
                box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
            }

            .mindmap-node.editing {
                box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.3);
            }

            .mindmap-node.node-hover {
                border-color: #667eea;
            }

            .mindmap-node.node-deleting {
                animation: nodeDeleteAnimation 0.3s ease-out forwards;
            }

            @keyframes nodeDeleteAnimation {
                to {
                    opacity: 0;
                    transform: translate(-50%, -50%) scale(0.8);
                }
            }

            .node-content {
                position: relative;
            }

            .node-text {
                display: inline-block;
                word-wrap: break-word;
                line-height: 1.4;
            }

            .node-controls {
                position: absolute;
                top: -35px;
                left: 50%;
                transform: translateX(-50%);
                display: flex;
                gap: 5px;
                background: rgba(255, 255, 255, 0.95);
                padding: 5px;
                border-radius: 20px;
                box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
                backdrop-filter: blur(10px);
            }

            .node-btn {
                width: 24px;
                height: 24px;
                border: none;
                border-radius: 50%;
                background: transparent;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 12px;
                transition: all 0.2s ease;
            }

            .node-btn:hover {
                background: rgba(0, 0, 0, 0.1);
                transform: scale(1.1);
            }

            .color-picker {
                border: 1px solid #e2e8f0;
            }

            .color-option {
                width: 25px;
                height: 25px;
                border-radius: 50%;
                cursor: pointer;
                border: 2px solid transparent;
                transition: all 0.2s ease;
            }

            .color-option:hover {
                border-color: #667eea;
                transform: scale(1.1);
            }

            .node-context-menu {
                border: 1px solid #e2e8f0;
            }

            .context-menu-item {
                padding: 8px 15px;
                cursor: pointer;
                transition: background 0.2s ease;
                display: flex;
                align-items: center;
                gap: 8px;
            }

            .context-menu-item:hover {
                background: #f8fafc;
            }

            .context-menu-item.delete:hover {
                background: #fee2e2;
                color: #dc2626;
            }

            .mindmap-node.central {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                font-weight: 600;
                font-size: 1.1rem;
                z-index: 15;
            }

            .mindmap-node.level-1 {
                background: #f0f9ff;
                border-color: #0ea5e9;
            }

            .mindmap-node.level-2 {
                background: #f0fdf4;
                border-color: #22c55e;
            }

            .mindmap-node.level-3 {
                background: #fefce8;
                border-color: #eab308;
            }
        `;
        document.head.appendChild(style);
    }

    getAllNodes() {
        return Array.from(this.nodes.values());
    }

    getNode(nodeId) {
        return this.nodes.get(nodeId);
    }

    clearAllNodes() {
        this.nodes.forEach((node) => {
            node.element.remove();
        });
        this.nodes.clear();
    }

    exportNodesData() {
        const nodes = [];
        this.nodes.forEach((node) => {
            const rect = node.element.getBoundingClientRect();
            const containerRect = this.container.getBoundingClientRect();
            
            nodes.push({
                ...node.data,
                x: ((rect.left - containerRect.left + rect.width / 2) / containerRect.width) * 100,
                y: ((rect.top - containerRect.top + rect.height / 2) / containerRect.height) * 100
            });
        });
        return nodes;
    }
}

export default NodeManager;