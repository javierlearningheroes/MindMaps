class ConnectionManager {
    constructor(container) {
        this.container = container;
        this.connections = new Map();
        this.svgNamespace = 'http://www.w3.org/2000/svg';
        this.svgContainer = null;
        this.initializeSVG();
    }

    initializeSVG() {
        // Crear contenedor SVG para las conexiones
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
        
        // Añadir definiciones para gradientes y efectos
        const defs = document.createElementNS(this.svgNamespace, 'defs');
        
        // Gradiente para conexiones principales
        const mainGradient = document.createElementNS(this.svgNamespace, 'linearGradient');
        mainGradient.setAttribute('id', 'mainConnectionGradient');
        mainGradient.innerHTML = `
            <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#764ba2;stop-opacity:0.8" />
        `;
        
        // Gradiente para conexiones secundarias
        const secondaryGradient = document.createElementNS(this.svgNamespace, 'linearGradient');
        secondaryGradient.setAttribute('id', 'secondaryConnectionGradient');
        secondaryGradient.innerHTML = `
            <stop offset="0%" style="stop-color:#10b981;stop-opacity:0.8" />
            <stop offset="100%" style="stop-color:#059669;stop-opacity:0.6" />
        `;

        // Filtro para sombra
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
        
        // Estilos según el tipo de conexión
        const styles = this.getConnectionStyles(connection.type);
        Object.entries(styles).forEach(([key, value]) => {
            path.style[key] = value;
        });

        // Añadir animación de aparición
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
            case 'relation':
                return {
                    ...baseStyles,
                    stroke: '#f59e0b',
                    strokeWidth: '1.5',
                    strokeDasharray: '3,3'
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

        // Calcular posiciones relativas al contenedor
        const fromX = fromRect.left - containerRect.left + fromRect.width / 2;
        const fromY = fromRect.top - containerRect.top + fromRect.height / 2;
        const toX = toRect.left - containerRect.left + toRect.width / 2;
        const toY = toRect.top - containerRect.top + toRect.height / 2;

        // Calcular puntos de conexión en los bordes de los nodos
        const fromPoint = this.getConnectionPoint(fromRect, toRect, 'from');
        const toPoint = this.getConnectionPoint(toRect, fromRect, 'to');

        const fromConnectionX = fromX + fromPoint.x;
        const fromConnectionY = fromY + fromPoint.y;
        const toConnectionX = toX + toPoint.x;
        const toConnectionY = toY + toPoint.y;

        // Crear curva suave
        const pathData = this.createCurvePath(
            fromConnectionX, fromConnectionY,
            toConnectionX, toConnectionY
        );

        connection.element.setAttribute('d', pathData);
    }

    getConnectionPoint(nodeRect, targetRect, direction) {
        const nodeCenterX = nodeRect.width / 2;
        const nodeCenterY = nodeRect.height / 2;
        
        const targetCenterX = targetRect.left - nodeRect.left + targetRect.width / 2;
        const targetCenterY = targetRect.top - nodeRect.top + targetRect.height / 2;
        
        const angle = Math.atan2(targetCenterY - nodeCenterY, targetCenterX - nodeCenterX);
        
        const radius = Math.min(nodeRect.width, nodeRect.height) / 2;
        
        return {
            x: Math.cos(angle) * radius,
            y: Math.sin(angle) * radius
        };
    }

    createCurvePath(fromX, fromY, toX, toY) {
        const dx = toX - fromX;
        const dy = toY - fromY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Control points for smooth curve
        const curvature = Math.min(distance * 0.3, 100);
        
        let cp1x, cp1y, cp2x, cp2y;
        
        if (Math.abs(dx) > Math.abs(dy)) {
            // Horizontal dominant
            cp1x = fromX + curvature;
            cp1y = fromY;
            cp2x = toX - curvature;
            cp2y = toY;
        } else {
            // Vertical dominant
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

    hideConnection(connectionId) {
        const connection = this.connections.get(connectionId);
        if (connection && connection.element) {
            connection.element.style.opacity = '0';
            connection.isVisible = false;
        }
    }

    showConnection(connectionId) {
        const connection = this.connections.get(connectionId);
        if (connection && connection.element) {
            connection.element.style.opacity = '1';
            connection.isVisible = true;
        }
    }

    animateConnection(connectionId, duration = 1000) {
        const connection = this.connections.get(connectionId);
        if (!connection || !connection.element) return;

        const path = connection.element;
        const length = path.getTotalLength();
        
        path.style.strokeDasharray = `${length} ${length}`;
        path.style.strokeDashoffset = length;
        path.style.transition = `stroke-dashoffset ${duration}ms ease-in-out`;
        
        setTimeout(() => {
            path.style.strokeDashoffset = '0';
        }, 50);

        setTimeout(() => {
            path.style.strokeDasharray = 'none';
            path.style.transition = 'all 0.3s ease';
        }, duration + 100);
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

            .connection-relation:hover {
                stroke-width: 2.5;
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

export default ConnectionManager;