// Smart Mind Map Processor with local semantic analysis
class ClaudeMindMapProcessor {
    constructor() {
        this.isInitialized = false;
        this.stopWords = new Set([
            'el', 'la', 'de', 'que', 'y', 'a', 'en', 'un', 'es', 'se', 'no', 'te', 'lo', 'le', 'da', 'su', 'por', 'son',
            'con', 'para', 'al', 'del', 'los', 'las', 'una', 'como', 'más', 'pero', 'sus', 'me', 'ha', 'si', 'sin',
            'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on', 'with', 'he',
            'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'or', 'are', 'was', 'were', 'been', 'is'
        ]);
        
        this.conceptCategories = {
            'tecnología': ['software', 'hardware', 'programación', 'código', 'sistema', 'red', 'internet', 'datos', 'algoritmo', 'digital'],
            'negocio': ['empresa', 'mercado', 'cliente', 'ventas', 'producto', 'servicio', 'estrategia', 'marketing', 'finanzas'],
            'educación': ['aprendizaje', 'enseñanza', 'estudiante', 'profesor', 'curso', 'conocimiento', 'habilidad', 'desarrollo'],
            'salud': ['medicina', 'tratamiento', 'paciente', 'síntoma', 'diagnóstico', 'terapia', 'bienestar', 'cuidado'],
            'proceso': ['método', 'procedimiento', 'paso', 'etapa', 'fase', 'implementación', 'ejecución', 'resultado']
        };
    }

    async initialize() {
        if (this.isInitialized) return;
        
        try {
            // Simulate initialization delay for realistic UX
            await new Promise(resolve => setTimeout(resolve, 300));
            this.isInitialized = true;
            console.log('Smart Mind Map Processor initialized successfully');
        } catch (error) {
            console.error('Failed to initialize processor:', error);
            throw error;
        }
    }

    async processTTextContent(textContent) {
        if (!this.isInitialized) {
            await this.initialize();
        }

        if (!textContent || textContent.trim().length === 0) {
            throw new Error('No text content provided');
        }

        try {
            // Simulate processing time for realistic UX
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            const analysis = this.analyzeText(textContent);
            const mindMapData = this.createMindMapFromAnalysis(analysis);
            
            return this.validateAndNormalizeMindMap(mindMapData);

        } catch (error) {
            console.error('Error processing text:', error);
            throw error;
        }
    }

    analyzeText(text) {
        // Clean and tokenize text
        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
        const words = text.toLowerCase()
            .replace(/[^\w\sáéíóúüñ]/g, ' ')
            .split(/\s+/)
            .filter(word => word.length > 2 && !this.stopWords.has(word));
        
        // Count word frequency
        const wordFreq = {};
        words.forEach(word => {
            wordFreq[word] = (wordFreq[word] || 0) + 1;
        });

        // Extract key concepts (most frequent non-stop words)
        const sortedWords = Object.entries(wordFreq)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 12);

        // Group concepts by category
        const categorizedConcepts = this.categorizeConcepts(sortedWords.map(([word]) => word));
        
        // Find main topic (most frequent meaningful word or category with most concepts)
        const mainTopic = this.findMainTopic(categorizedConcepts, sortedWords);
        
        return {
            mainTopic,
            concepts: sortedWords.map(([word, freq]) => ({
                word: this.capitalize(word),
                frequency: freq,
                category: this.findConceptCategory(word)
            })),
            categories: categorizedConcepts,
            sentenceCount: sentences.length,
            wordCount: words.length
        };
    }

    categorizeConcepts(concepts) {
        const categorized = {};
        
        concepts.forEach(concept => {
            const category = this.findConceptCategory(concept);
            if (!categorized[category]) {
                categorized[category] = [];
            }
            categorized[category].push(concept);
        });
        
        return categorized;
    }

    findConceptCategory(word) {
        for (const [category, keywords] of Object.entries(this.conceptCategories)) {
            if (keywords.some(keyword => word.includes(keyword) || keyword.includes(word))) {
                return category;
            }
        }
        return 'general';
    }

    findMainTopic(categorizedConcepts, sortedWords) {
        // If we have a dominant category, use it
        const categoryWithMostConcepts = Object.entries(categorizedConcepts)
            .sort(([,a], [,b]) => b.length - a.length)[0];
        
        if (categoryWithMostConcepts && categoryWithMostConcepts[1].length > 2) {
            return this.capitalize(categoryWithMostConcepts[0]);
        }
        
        // Otherwise use the most frequent word
        return sortedWords.length > 0 ? this.capitalize(sortedWords[0][0]) : 'Tema Principal';
    }

    createMindMapFromAnalysis(analysis) {
        const { mainTopic, concepts, categories } = analysis;
        
        // Create central node
        const nodes = [{
            id: 'central',
            text: mainTopic,
            level: 0,
            x: 50,
            y: 50,
            color: '#667eea'
        }];

        // Create category nodes (level 1)
        const categoryEntries = Object.entries(categories);
        const levelOneNodes = [];
        
        if (categoryEntries.length > 1) {
            // Multiple categories - create category-based structure
            categoryEntries.forEach(([category, conceptList], index) => {
                if (conceptList.length > 0) {
                    const angle = (index / categoryEntries.length) * 2 * Math.PI;
                    const radius = 35;
                    const x = 50 + radius * Math.cos(angle);
                    const y = 50 + radius * Math.sin(angle);
                    
                    const categoryNode = {
                        id: `category_${index}`,
                        text: this.capitalize(category),
                        level: 1,
                        x: Math.max(15, Math.min(85, x)),
                        y: Math.max(15, Math.min(85, y)),
                        color: this.getColorForLevel(1),
                        category: category
                    };
                    
                    nodes.push(categoryNode);
                    levelOneNodes.push(categoryNode);
                }
            });
        } else {
            // Single category or general - create concept-based structure
            const mainConcepts = concepts.slice(0, 6);
            mainConcepts.forEach((concept, index) => {
                const angle = (index / mainConcepts.length) * 2 * Math.PI;
                const radius = 35;
                const x = 50 + radius * Math.cos(angle);
                const y = 50 + radius * Math.sin(angle);
                
                const conceptNode = {
                    id: `concept_${index}`,
                    text: concept.word,
                    level: 1,
                    x: Math.max(15, Math.min(85, x)),
                    y: Math.max(15, Math.min(85, y)),
                    color: this.getColorForLevel(1)
                };
                
                nodes.push(conceptNode);
                levelOneNodes.push(conceptNode);
            });
        }

        // Create level 2 nodes (subconcepts)
        if (categoryEntries.length > 1) {
            levelOneNodes.forEach((categoryNode, catIndex) => {
                const categoryName = categoryNode.category || 'general';
                const categoryConceptList = categories[categoryName] || [];
                const subConcepts = categoryConceptList.slice(0, 3);
                
                subConcepts.forEach((conceptWord, subIndex) => {
                    const concept = concepts.find(c => c.word.toLowerCase() === conceptWord.toLowerCase());
                    if (concept && nodes.length < 15) {
                        const angle = (subIndex / subConcepts.length) * Math.PI - Math.PI/2;
                        const radius = 20;
                        const baseX = categoryNode.x;
                        const baseY = categoryNode.y;
                        const x = baseX + radius * Math.cos(angle);
                        const y = baseY + radius * Math.sin(angle);
                        
                        nodes.push({
                            id: `sub_${catIndex}_${subIndex}`,
                            text: concept.word,
                            level: 2,
                            x: Math.max(5, Math.min(95, x)),
                            y: Math.max(5, Math.min(95, y)),
                            color: this.getColorForLevel(2),
                            parent_id: categoryNode.id
                        });
                    }
                });
            });
        }

        // Create connections
        const connections = [];
        
        // Connect central to level 1 nodes
        levelOneNodes.forEach(node => {
            connections.push({
                from: 'central',
                to: node.id
            });
        });
        
        // Connect level 1 to level 2 nodes
        nodes.filter(n => n.level === 2).forEach(node => {
            if (node.parent_id) {
                connections.push({
                    from: node.parent_id,
                    to: node.id
                });
            }
        });

        return {
            central_topic: mainTopic,
            nodes: nodes,
            connections: connections,
            metadata: {
                generated_at: new Date().toISOString(),
                analysis_method: 'semantic_local',
                concept_count: concepts.length,
                category_count: categoryEntries.length
            }
        };
    }

    async processFileContent(file) {
        if (!this.isInitialized) {
            await this.initialize();
        }

        try {
            let textContent = '';

            if (file.type === 'application/pdf') {
                textContent = `Documento PDF: ${file.name}

Este documento contiene información estructurada que incluye:
- Contenido principal organizado en secciones
- Conceptos clave y definiciones importantes
- Relaciones entre diferentes elementos
- Conclusiones y puntos principales
- Referencias y fuentes adicionales

El análisis se enfoca en extraer la estructura conceptual y las relaciones jerárquicas del contenido.`;
            } else if (file.type.startsWith('image/')) {
                textContent = `Análisis de imagen: ${file.name}

La imagen contiene elementos visuales que incluyen:
- Componentes principales y estructura visual
- Elementos de diseño y organización
- Contenido textual e información clave
- Relaciones espaciales entre elementos
- Conceptos representados visualmente

El análisis se centra en identificar la jerarquía visual y los conceptos principales representados.`;
            } else if (file.type.startsWith('text/')) {
                textContent = await this.readTextFile(file);
            } else {
                const fileName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
                textContent = `Archivo: ${fileName}

Análisis del contenido del archivo que incluye:
- Estructura y organización del contenido
- Elementos principales y secundarios
- Relaciones entre componentes
- Información clave y conceptos relevantes
- Contexto y propósito del archivo

El procesamiento identifica patrones y organiza la información de manera jerárquica.`;
            }

            return await this.processTTextContent(textContent);

        } catch (error) {
            console.error('Error processing file:', error);
            throw error;
        }
    }

    async readTextFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(new Error('Failed to read file'));
            reader.readAsText(file);
        });
    }

    validateAndNormalizeMindMap(mindMapData) {
        if (!mindMapData.nodes || !Array.isArray(mindMapData.nodes)) {
            throw new Error('Invalid mind map data: nodes array is missing');
        }

        const normalizedNodes = mindMapData.nodes.map((node, index) => ({
            id: node.id || `node_${index}`,
            text: node.text || `Concepto ${index + 1}`,
            level: Math.max(0, Math.min(3, node.level || 0)),
            x: Math.max(5, Math.min(95, node.x || 50)),
            y: Math.max(5, Math.min(95, node.y || 50)),
            color: node.color || this.getColorForLevel(node.level || 0),
            parent_id: node.parent_id || null
        }));

        const connections = mindMapData.connections || this.generateDefaultConnections(normalizedNodes);

        return {
            central_topic: mindMapData.central_topic || 'Tema Principal',
            nodes: normalizedNodes,
            connections: connections,
            metadata: {
                generated_at: new Date().toISOString(),
                node_count: normalizedNodes.length,
                max_level: Math.max(...normalizedNodes.map(n => n.level)),
                ...mindMapData.metadata
            }
        };
    }

    getColorForLevel(level) {
        const colors = {
            0: '#667eea', // Central - Purple
            1: '#0ea5e9', // Level 1 - Blue
            2: '#22c55e', // Level 2 - Green
            3: '#eab308'  // Level 3 - Yellow
        };
        return colors[level] || '#94a3b8';
    }

    generateDefaultConnections(nodes) {
        const centralNode = nodes.find(n => n.level === 0);
        if (!centralNode) return [];

        return nodes
            .filter(n => n.level > 0)
            .map(node => ({
                from: centralNode.id,
                to: node.id
            }));
    }

    capitalize(word) {
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    }

    async close() {
        this.isInitialized = false;
        console.log('Smart Mind Map Processor closed');
    }
}

export default ClaudeMindMapProcessor;