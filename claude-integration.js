// Using direct Anthropic SDK instead of Claude Code SDK for browser compatibility
class ClaudeMindMapProcessor {
    constructor() {
        // API Key should be loaded from environment variables or config
        this.apiKey = process.env.ANTHROPIC_API_KEY || null;
        this.isInitialized = false;
    }

    async initialize() {
        if (this.isInitialized) return;

        try {
            // Using direct API calls instead of SDK for browser compatibility
            const testResponse = await fetch('https://api.anthropic.com/v1/messages', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': this.apiKey,
                    'anthropic-version': '2023-06-01'
                },
                body: JSON.stringify({
                    model: 'claude-3-haiku-20240307',
                    max_tokens: 100,
                    messages: [
                        {
                            role: 'user',
                            content: 'Test connection'
                        }
                    ]
                })
            });

                this.isInitialized = true;
                console.log('Claude API initialized successfully');
            } else {
                throw new Error(`API test failed: ${testResponse.status}`);
            }
        } catch (error) {
            console.error('Failed to initialize Claude API:', error);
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
            const systemPrompt = `You are a document mind mapper agent specialized in creating structured mind maps from text content. 

Your task is to:
1. Analyze the provided text content
2. Identify key concepts, themes, and relationships
3. Create a hierarchical structure of nodes for a mind map
4. Return the result as a JSON object with nodes and connections

Format your response as JSON with this structure:
{
    "central_topic": "Main theme",
    "nodes": [
        {
            "id": "unique_id",
            "text": "Node content",
            "level": 0,
            "x": 50,
            "y": 50,
            "color": "#hex_color",
            "parent_id": null
        }
    ],
    "connections": [
        {
            "from": "node_id",
            "to": "node_id"
        }
    ]
}`;

            const userPrompt = `Please create a mind map from the following text content. Analyze the key concepts and create a hierarchical structure with nodes and connections:

Text content:
"""
${textContent}
"""

Return only the JSON response with the mind map structure.`;

            const response = await fetch('https://api.anthropic.com/v1/messages', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': this.apiKey,
                    'anthropic-version': '2023-06-01'
                },
                body: JSON.stringify({
                    model: 'claude-3-haiku-20240307',
                    max_tokens: 4000,
                    system: systemPrompt,
                    messages: [
                        {
                            role: 'user',
                            content: userPrompt
                        }
                    ]
                })
            });

            if (!response.ok) {
                throw new Error(`API request failed: ${response.status}`);
            }

            const data = await response.json();
            const content = data.content[0].text;
            
            let mindMapData;
            try {
                mindMapData = JSON.parse(content);
            } catch (parseError) {
                console.warn('Failed to parse JSON response, trying to extract JSON:', parseError);
                mindMapData = this.extractJSONFromResponse(content);
            }

            if (!mindMapData) {
                throw new Error('Failed to get valid mind map data from Claude');
            }

            return this.validateAndNormalizeMindMap(mindMapData);

        } catch (error) {
            console.error('Error processing text with Claude:', error);
            throw error;
        }
    }

    extractJSONFromResponse(content) {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            try {
                return JSON.parse(jsonMatch[0]);
            } catch (error) {
                console.error('Failed to parse extracted JSON:', error);
            }
        }
        return null;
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
            color: node.color || this.getDefaultColorForLevel(node.level || 0),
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
                max_level: Math.max(...normalizedNodes.map(n => n.level))
            }
        };
    }

    getDefaultColorForLevel(level) {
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

    async processFileContent(file) {
        if (!this.isInitialized) {
            await this.initialize();
        }

        try {
            let textContent = '';

            if (file.type === 'application/pdf') {
                // For now, create a basic structure based on filename
                textContent = `Documento PDF: ${file.name}\n\nContenido: Análisis de documento PDF con conceptos principales organizados en estructura jerárquica.`;
            } else if (file.type.startsWith('image/')) {
                textContent = `Imagen: ${file.name}\n\nAnálisis visual: Elementos principales, conceptos visuales y estructura de la imagen.`;
            } else if (file.type.startsWith('text/')) {
                textContent = await this.readTextFile(file);
            } else {
                textContent = `Archivo: ${file.name}\n\nTipo: ${file.type}\n\nEstructura: Análisis del contenido del archivo con conceptos organizados jerárquicamente.`;
            }

            return await this.processTTextContent(textContent);

        } catch (error) {
            console.error('Error processing file:', error);
            throw error;
        }
    }

    async extractTextFromPDF(file) {
        throw new Error('PDF processing not yet implemented. Please use text input for now.');
    }

    async extractTextFromImage(file) {
        throw new Error('Image processing not yet implemented. Please use text input for now.');
    }

    async readTextFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(new Error('Failed to read file'));
            reader.readAsText(file);
        });
    }

    async close() {
        if (this.client) {
            await this.client.close();
            this.client = null;
            this.isInitialized = false;
        }
    }
}

export default ClaudeMindMapProcessor;