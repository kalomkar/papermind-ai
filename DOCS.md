# PaperMind AI - Project Documentation

## 1. Project Synopsis
PaperMind AI is an advanced research synthesis platform designed to help students, academics, and professionals navigate the overwhelming volume of scientific literature. By leveraging the power of Gemini 2.0 Flash AI, it transforms dense PDFs into scannable summaries, extracts critical topical nodes, and allows researchers to interrogate their papers via a contextual neural chat interface.

## 2. Abstract
The sheer volume of research papers published daily makes it impossible for individuals to keep pace. PaperMind AI addresses this information overload by providing an automated synthesis layer. The application uses natural language processing (NLP) to parse PDF structures, summarize complex mathematical and technical findings into beginner-friendly explanations, and generate citations in multiple academic formats. Its core innovation lies in the "Neural Chat" which uses a RAG (Retrieval-Augmented Generation) inspired approach to ensure AI answers are grounded strictly in the uploaded document’s context.

## 3. Problem Statement
Researchers spend approximately 50-70% of their time simply reading and filtering papers to find relevant data. Traditional PDF readers are passive and do not provide interactive intelligence. There is a critical need for an "Active Reading" environment that can:
- Instantly summarize multi-page documents.
- Identify key technologies and methodologies automatically.
- Provide a conversational interface for targeted queries.

## 4. Objectives
- **Accelerate Literature Review**: Reduce the time to understand a paper from hours to minutes.
- **Contextual Intelligence**: Provide AI responses that are 100% verified against the source text.
- **Academic Streamlining**: Automate citation and note-taking processes.
- **Accessibility**: Provide voice synthesis for auditory learners.

## 5. System Architecture
The system follows a modern full-stack decoupling:
- **Frontend**: React.js with Vite, styled using a "Hardware-Specialist" theme (Tailwind + Framer Motion).
- **Backend**: Node.js/Express handling PDF stream processing and AI orchestration.
- **AI Brain**: Google Gemini 2.0 API for summarization, entity extraction, and conversational RAG.
- **Database/Auth**: Firebase Cloud Firestore and Authentication for secure user data silos.

## 6. Future Scope
- **Neural Link Canvas**: A visual mind-map generator connecting multiple papers.
- **Collaborative Research Vaults**: Real-time shared libraries for research teams.
- **Cross-Paper Analysis**: AI comparison of findings across different studies.
- **Mobile Neural Node**: Dedicated mobile app for research on-the-go.

## 7. Viva Q&A
**Q1: How do you handle long PDFs that exceed token limits?**
A: We use text-chunking and sliding window context management to ensure Gemini receives the most relevant sections of the paper for query processing.

**Q2: How do you ensure citations are accurate?**
A: We extract the 'info' and 'metadata' headers from the PDF (using pdf-parse) and map them to standard APA/MLA/IEEE templates.

**Q3: Why use Gemini over other LLMs?**
A: Gemini offers a massive context window (up to 2M tokens) and multimodal capabilities, which are essential for long-form research paper analysis.

## 8. Installation Guide
1. Clone the repository.
2. Run `npm install`.
3. Configure `GEMINI_API_KEY` in `.env`.
4. Run `npm run dev` to launch the Neural Link.
