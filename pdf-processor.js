class PDFProcessor {
    constructor() {
        this.isLoaded = false;
        this.pdfjsLib = null;
        this.init();
    }

    async init() {
        try {
            // Load PDF.js from CDN
            if (!window.pdfjsLib) {
                await this.loadPDFJS();
            }
            this.pdfjsLib = window.pdfjsLib;
            this.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            this.isLoaded = true;
            console.log('PDF processor initialized successfully');
        } catch (error) {
            console.error('Failed to initialize PDF processor:', error);
            throw error;
        }
    }

    async loadPDFJS() {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    async extractTextFromPDF(file) {
        if (!this.isLoaded) {
            await this.init();
        }

        try {
            const arrayBuffer = await this.fileToArrayBuffer(file);
            const pdf = await this.pdfjsLib.getDocument(arrayBuffer).promise;
            
            let fullText = '';
            const numPages = pdf.numPages;
            
            console.log(`Processing PDF with ${numPages} pages...`);
            
            for (let pageNum = 1; pageNum <= Math.min(numPages, 10); pageNum++) {
                const page = await pdf.getPage(pageNum);
                const textContent = await page.getTextContent();
                
                const pageText = textContent.items
                    .map(item => item.str)
                    .join(' ')
                    .replace(/\s+/g, ' ')
                    .trim();
                
                if (pageText.length > 0) {
                    fullText += pageText + '\n\n';
                }
            }
            
            if (fullText.trim().length === 0) {
                throw new Error('No se pudo extraer texto del PDF. El archivo podría estar protegido o ser una imagen escaneada.');
            }
            
            return fullText.trim();
            
        } catch (error) {
            console.error('Error extracting text from PDF:', error);
            throw new Error(`Error procesando PDF: ${error.message}`);
        }
    }

    fileToArrayBuffer(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = e => resolve(e.target.result);
            reader.onerror = reject;
            reader.readAsArrayBuffer(file);
        });
    }

    // Text analysis and summarization
    analyzeAndSummarize(text, maxLength = 2000) {
        if (text.length <= maxLength) {
            return text;
        }

        // Split into paragraphs and sentences
        const paragraphs = text.split(/\n\s*\n/);
        const sentences = [];
        
        paragraphs.forEach(paragraph => {
            const paragraphSentences = paragraph.split(/[.!?]+/)
                .map(s => s.trim())
                .filter(s => s.length > 20);
            sentences.push(...paragraphSentences);
        });

        // Score sentences based on keyword frequency and position
        const wordFreq = this.calculateWordFrequency(text);
        const scoredSentences = sentences.map((sentence, index) => ({
            sentence,
            score: this.scoreSentence(sentence, wordFreq, index, sentences.length),
            index
        }));

        // Sort by score and take top sentences
        scoredSentences.sort((a, b) => b.score - a.score);
        
        let summary = '';
        let currentLength = 0;
        
        for (const { sentence } of scoredSentences) {
            if (currentLength + sentence.length > maxLength) break;
            summary += sentence + '. ';
            currentLength += sentence.length + 2;
        }
        
        return summary.trim();
    }

    calculateWordFrequency(text) {
        const words = text.toLowerCase()
            .replace(/[^\w\sáéíóúüñ]/g, ' ')
            .split(/\s+/)
            .filter(word => word.length > 3);
        
        const freq = {};
        words.forEach(word => {
            freq[word] = (freq[word] || 0) + 1;
        });
        
        return freq;
    }

    scoreSentence(sentence, wordFreq, position, totalSentences) {
        const words = sentence.toLowerCase().split(/\s+/);
        let score = 0;
        
        // Word frequency score
        words.forEach(word => {
            if (wordFreq[word]) {
                score += wordFreq[word];
            }
        });
        
        // Position bonus (first and last sentences often important)
        if (position < totalSentences * 0.1 || position > totalSentences * 0.9) {
            score *= 1.2;
        }
        
        // Length penalty for very short or very long sentences
        if (sentence.length < 30 || sentence.length > 200) {
            score *= 0.7;
        }
        
        return score;
    }
}

export default PDFProcessor;
