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
            .slice(0, 10); // Máximo 10 oraciones para análisis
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

        // Ordenar por frecuencia y relevancia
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
        // Si hay conceptos identificados, usar el más fuerte
        const strongestConcept = Object.entries(concepts)
            .sort((a, b) => b[1].strength - a[1].strength)[0];

        if (strongestConcept && strongestConcept[1].strength > 0.5) {
            return strongestConcept[1].name;
        }

        // Si no, usar la keyword más relevante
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

        // Añadir conceptos como ramas principales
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

        // Si no hay suficientes conceptos, añadir keywords directamente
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

export default TextAnalyzer;