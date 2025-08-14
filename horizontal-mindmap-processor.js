import PDFProcessor from './pdf-processor.js';

class HorizontalMindMapProcessor {
    constructor() {
        this.isInitialized = false;
        this.pdfProcessor = new PDFProcessor();
        
        this.stopWords = new Set([
            'el', 'la', 'de', 'que', 'y', 'a', 'en', 'un', 'es', 'se', 'no', 'te', 'lo', 'le', 'da', 'su', 'por', 'son',
            'con', 'para', 'al', 'del', 'los', 'las', 'una', 'como', 'más', 'pero', 'sus', 'me', 'ha', 'si', 'sin', 'sobre',
            'todo', 'esta', 'este', 'estos', 'estas', 'sido', 'estar', 'tener', 'hacer', 'ver', 'dar', 'muy', 'también',
            'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on', 'with', 'he',
            'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'or', 'are', 'was', 'were', 'been', 'is', 'an',
            'will', 'can', 'would', 'could', 'should', 'may', 'might', 'must', 'shall', 'all', 'any', 'some', 'each'
        ]);
        
        this.keywordCategories = {
            'proceso': ['proceso', 'procedimiento', 'método', 'metodología', 'paso', 'etapa', 'fase', 'implementación', 'desarrollo'],
            'gestión': ['gestión', 'administración', 'dirección', 'liderazgo', 'coordinación', 'supervisión', 'control'],
            'análisis': ['análisis', 'evaluación', 'investigación', 'estudio', 'revisión', 'examen', 'diagnóstico'],
            'tecnología': ['tecnología', 'software', 'hardware', 'sistema', 'plataforma', 'herramienta', 'aplicación', 'digital'],
            'negocio': ['negocio', 'empresa', 'organización', 'comercial', 'mercado', 'cliente', 'producto', 'servicio'],
            'estrategia': ['estrategia', 'planificación', 'objetivo', 'meta', 'visión', 'misión', 'táctica'],
            'calidad': ['calidad', 'mejora', 'optimización', 'eficiencia', 'efectividad', 'productividad', 'rendimiento'],
            'comunicación': ['comunicación', 'información', 'mensaje', 'contenido', 'datos', 'conocimiento']
        };
    }

    async initialize() {
        if (this.isInitialized) return;
        
        try {
            await this.pdfProcessor.init();
            this.isInitialized = true;
            console.log('Horizontal Mind Map Processor initialized successfully');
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
            console.log('Processing text content:', textContent.substring(0, 200) + '...');
            
            // Analyze text and extract concepts
            const analysis = this.performDeepTextAnalysis(textContent);
            
            // Create horizontal mind map structure
            const mindMapData = this.createHorizontalMindMap(analysis);
            
            return this.validateAndNormalizeMindMap(mindMapData);

        } catch (error) {
            console.error('Error processing text:', error);
            throw error;
        }
    }

    async processFileContent(file) {
        if (!this.isInitialized) {
            await this.initialize();
        }

        try {
            let textContent = '';
            console.log('Processing file:', file.name, file.type);

            if (file.type === 'application/pdf') {
                console.log('Extracting text from PDF...');
                textContent = await this.pdfProcessor.extractTextFromPDF(file);
                console.log('Extracted text length:', textContent.length);
                
                if (textContent.length > 3000) {
                    textContent = this.pdfProcessor.analyzeAndSummarize(textContent, 2500);
                    console.log('Summarized text length:', textContent.length);
                }
            } else if (file.type.startsWith('text/')) {
                textContent = await this.readTextFile(file);
            } else if (file.type.startsWith('image/')) {
                // For images, we'll create a placeholder analysis
                textContent = this.generateImageAnalysisText(file);
            } else {
                // For other file types, analyze filename and create structure
                textContent = this.generateFileAnalysisText(file);
            }

            return await this.processTTextContent(textContent);

        } catch (error) {
            console.error('Error processing file:', error);
            throw error;
        }
    }

    performDeepTextAnalysis(text) {
        console.log('Performing deep text analysis...');
        
        // Split into logical sections
        const sections = this.identifySections(text);
        
        // Extract key concepts with context
        const concepts = this.extractKeyConceptsWithContext(text);
        
        // Build hierarchical structure
        const hierarchy = this.buildConceptHierarchy(concepts, sections);
        
        // Determine main topic
        const mainTopic = this.determineMainTopic(concepts, sections);
        
        return {
            mainTopic,
            sections,
            concepts,
            hierarchy,
            metadata: {
                wordCount: text.split(/\s+/).length,
                sectionCount: sections.length,
                conceptCount: concepts.length
            }
        };
    }

    identifySections(text) {
        // Look for section indicators
        const sectionPatterns = [
            /^\d+\.\s+(.+)/gm,           // Numbered sections: "1. Introduction"
            /^[A-Z][^.!?]*:$/gm,         // Headers ending with colon
            /^[A-Z\s]{3,}$/gm,           // ALL CAPS headers
            /\n\s*([A-Z][^.!?]{10,50})\s*\n/g // Standalone headers
        ];
        
        const sections = [];
        const lines = text.split('\n');
        
        // Look for clear section breaks
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            
            if (line.length > 0) {
                // Check if this looks like a header
                const isHeader = sectionPatterns.some(pattern => {
                    pattern.lastIndex = 0;
                    return pattern.test(line);
                });
                
                if (isHeader || (line.length < 50 && line.endsWith(':')) || 
                    (line === line.toUpperCase() && line.length > 5 && line.length < 50)) {
                    
                    // Extract content for this section
                    let content = '';
                    for (let j = i + 1; j < lines.length && content.length < 500; j++) {
                        const nextLine = lines[j].trim();
                        if (nextLine.length > 0 && !this.looksLikeHeader(nextLine)) {
                            content += nextLine + ' ';
                        } else if (this.looksLikeHeader(nextLine)) {
                            break;
                        }
                    }
                    
                    if (content.trim().length > 50) {
                        sections.push({
                            title: line.replace(/^\d+\.\s*/, '').replace(/:$/, '').trim(),
                            content: content.trim(),
                            position: i
                        });
                    }
                }
            }
        }
        
        // If no clear sections found, create sections by paragraphs
        if (sections.length === 0) {
            const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 100);
            paragraphs.slice(0, 5).forEach((paragraph, index) => {
                const firstSentence = paragraph.split(/[.!?]/)[0];
                const title = firstSentence.length > 80 ? 
                    firstSentence.substring(0, 50) + '...' : 
                    firstSentence;
                
                sections.push({
                    title: title.trim(),
                    content: paragraph.trim(),
                    position: index
                });
            });
        }
        
        return sections.slice(0, 6); // Limit to 6 main sections
    }

    looksLikeHeader(line) {
        return (line.length < 50 && line.endsWith(':')) ||
               (line === line.toUpperCase() && line.length > 5 && line.length < 50) ||
               /^\d+\.\s+/.test(line);
    }

    extractKeyConceptsWithContext(text) {
        const words = text.toLowerCase()
            .replace(/[^\w\sáéíóúüñ]/g, ' ')
            .split(/\s+/)
            .filter(word => word.length > 3 && !this.stopWords.has(word));
        
        // Count frequency
        const wordFreq = {};
        words.forEach(word => {
            wordFreq[word] = (wordFreq[word] || 0) + 1;
        });
        
        // Get most important words
        const sortedWords = Object.entries(wordFreq)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 20);
        
        // Enrich with categories and importance
        const concepts = sortedWords.map(([word, freq]) => ({
            word: this.capitalize(word),
            frequency: freq,
            category: this.categorizeWord(word),
            importance: this.calculateImportance(word, freq, words.length),
            originalWord: word
        }));
        
        return concepts;
    }

    categorizeWord(word) {
        for (const [category, keywords] of Object.entries(this.keywordCategories)) {
            if (keywords.some(keyword => 
                word.includes(keyword) || 
                keyword.includes(word) ||
                this.areSimilar(word, keyword)
            )) {
                return category;
            }
        }
        return 'concepto';
    }

    areSimilar(word1, word2) {
        // Simple similarity check
        const minLength = Math.min(word1.length, word2.length);
        if (minLength < 4) return false;
        
        const prefix = word1.substring(0, minLength - 1);
        return word2.startsWith(prefix) || word1.startsWith(word2.substring(0, minLength - 1));
    }

    calculateImportance(word, frequency, totalWords) {
        const relativeFreq = frequency / totalWords;
        const lengthBonus = Math.min(word.length / 10, 1.5);
        const categoryBonus = this.categorizeWord(word) !== 'concepto' ? 1.2 : 1;
        
        return relativeFreq * lengthBonus * categoryBonus;
    }

    buildConceptHierarchy(concepts, sections) {
        const hierarchy = {
            categories: {},
            mainConcepts: concepts.slice(0, 8),
            sections: sections
        };
        
        // Group concepts by category
        concepts.forEach(concept => {
            const category = concept.category;
            if (!hierarchy.categories[category]) {
                hierarchy.categories[category] = [];
            }
            hierarchy.categories[category].push(concept);
        });
        
        return hierarchy;
    }

    determineMainTopic(concepts, sections) {
        // Try to find the most important concept or section title
        if (sections.length > 0) {
            const firstSection = sections[0];
            if (firstSection.title.length < 50 && firstSection.title.length > 5) {
                return firstSection.title;
            }
        }
        
        if (concepts.length > 0) {
            const topConcept = concepts[0];
            return topConcept.word;
        }
        
        return 'Documento';
    }

    createHorizontalMindMap(analysis) {
        console.log('Creating horizontal mind map...');
        
        const { mainTopic, hierarchy, sections } = analysis;
        const nodes = [];
        const connections = [];
        
        // Central node (leftmost)
        const centralNode = {
            id: 'central',
            text: mainTopic,
            level: 0,
            x: 15, // Start from left
            y: 50,
            color: '#667eea'
        };
        nodes.push(centralNode);
        
        // Level 1 nodes (main branches) - use sections if available, otherwise categories
        const level1Items = sections.length > 0 ? 
            sections.slice(0, 5) : 
            Object.entries(hierarchy.categories).slice(0, 5);
        
        const level1Nodes = [];
        level1Items.forEach((item, index) => {
            const isSection = sections.length > 0;
            const text = isSection ? item.title : this.capitalize(item[0]);
            const ySpacing = 80 / (level1Items.length + 1);
            
            const node = {
                id: `level1_${index}`,
                text: text.length > 25 ? text.substring(0, 22) + '...' : text,
                level: 1,
                x: 35, // Second column
                y: 10 + (index + 1) * ySpacing,
                color: this.getColorForLevel(1),
                sourceData: item
            };
            
            nodes.push(node);
            level1Nodes.push(node);
            
            // Connect to central
            connections.push({
                from: 'central',
                to: node.id
            });
        });
        
        // Level 2 nodes (subconcepts)
        level1Nodes.forEach((level1Node, l1Index) => {
            const isSection = sections.length > 0;
            let subconcepts = [];
            
            if (isSection) {
                // Extract key concepts from section content
                const sectionWords = level1Node.sourceData.content
                    .toLowerCase()
                    .split(/\s+/)
                    .filter(word => word.length > 4 && !this.stopWords.has(word));
                
                const wordFreq = {};
                sectionWords.forEach(word => {
                    wordFreq[word] = (wordFreq[word] || 0) + 1;
                });
                
                subconcepts = Object.entries(wordFreq)
                    .sort(([,a], [,b]) => b - a)
                    .slice(0, 3)
                    .map(([word]) => this.capitalize(word));
            } else {
                // Use concepts from category
                const categoryName = level1Node.sourceData[0];
                const categoryConceptList = level1Node.sourceData[1];
                subconcepts = categoryConceptList
                    .slice(0, 3)
                    .map(concept => concept.word);
            }
            
            subconcepts.forEach((conceptText, subIndex) => {
                const yOffset = (subIndex - 1) * 8; // Small vertical spread
                
                const node = {
                    id: `level2_${l1Index}_${subIndex}`,
                    text: conceptText.length > 20 ? conceptText.substring(0, 17) + '...' : conceptText,
                    level: 2,
                    x: 60, // Third column
                    y: Math.max(5, Math.min(95, level1Node.y + yOffset)),
                    color: this.getColorForLevel(2),
                    parent_id: level1Node.id
                };
                
                nodes.push(node);
                
                // Connect to parent
                connections.push({
                    from: level1Node.id,
                    to: node.id
                });
            });
        });
        
        // Level 3 nodes (details) - only for some level 2 nodes to avoid clutter
        const selectedLevel2Nodes = nodes.filter(n => n.level === 2).slice(0, 3);
        selectedLevel2Nodes.forEach((level2Node, l2Index) => {
            // Add one detail node
            const detailText = `Detalle ${l2Index + 1}`;
            
            const node = {
                id: `level3_${l2Index}`,
                text: detailText,
                level: 3,
                x: 85, // Fourth column
                y: level2Node.y,
                color: this.getColorForLevel(3),
                parent_id: level2Node.id
            };
            
            nodes.push(node);
            
            connections.push({
                from: level2Node.id,
                to: node.id
            });
        });
        
        return {
            central_topic: mainTopic,
            nodes: nodes,
            connections: connections,
            metadata: {
                generated_at: new Date().toISOString(),
                layout: 'horizontal',
                analysis_method: 'deep_semantic',
                node_count: nodes.length,
                max_level: Math.max(...nodes.map(n => n.level)),
                ...analysis.metadata
            }
        };
    }

    generateImageAnalysisText(file) {
        return `Análisis de Imagen: ${file.name}

Esta imagen contiene elementos visuales organizados que incluyen:
- Componentes gráficos principales y estructura visual
- Elementos de diseño y composición espacial  
- Información visual y conceptos representados
- Relaciones jerárquicas entre elementos
- Contexto y mensaje visual transmitido

El análisis se enfoca en identificar la estructura conceptual y los elementos informativos presentes en la imagen.`;
    }

    generateFileAnalysisText(file) {
        const fileName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
        return `Análisis de Archivo: ${fileName}

Este archivo contiene información estructurada que incluye:
- Contenido principal organizado temáticamente
- Elementos clave y componentes importantes
- Estructura jerárquica de la información
- Relaciones entre diferentes secciones
- Contexto y propósito del documento

El procesamiento identifica patrones organizacionales y extrae la estructura conceptual del contenido.`;
    }

    async readTextFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(new Error('Failed to read text file'));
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
        console.log('Horizontal Mind Map Processor closed');
    }
}

export default HorizontalMindMapProcessor;
